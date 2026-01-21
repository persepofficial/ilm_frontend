// purchase-order-bootstrap-ui/src/lib/auth.ts

import type { NextAuthOptions } from "next-auth";
import AzureADProvider from "next-auth/providers/azure-ad";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    idToken?: string;
    roles?: string[];
  }

  interface User {
    roles?: string[];
  }

  interface JWT {
    accessToken?: string;
    idToken?: string;
    roles?: string[];
  }
}

async function refreshAccessToken(token: JWT) {
  try {
    const url = `https://login.microsoftonline.com/${process.env.AZURE_AD_TENANT_ID}/oauth2/v2.0/token`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.AZURE_AD_CLIENT_ID!,
        client_secret: process.env.AZURE_AD_CLIENT_SECRET!,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken as string,
        scope:`openid profile email offline_access api://${process.env.AZURE_AD_CLIENT_ID}/access_as_user`,
      }),
    });

    const refreshedTokens = await res.json();
    if (!res.ok) throw refreshedTokens;

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
    };
  } catch (error) {
    console.error("🔁 Token refresh failed:", error);
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID!,
      authorization: {
        params: {
          scope: `openid profile email offline_access api://${process.env.AZURE_AD_CLIENT_ID}/access_as_user`,
        },
      },
    }),
  ],

  secret: process.env.NEXTAUTH_SECRET,

  // ✅ Critical: this makes NextAuth use JWTs for sessions
  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, account, profile }) {
      if (account) {
        token.accessToken = account.access_token;
      }
      if (profile && (profile as any).roles) {
        token.roles = (profile as any).roles;
      }
      return token;
    },

    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      session.roles = (token.roles as string[] | undefined) || [];
      return session;
    },

    // ✅ After successful sign-in, always go to /dashboard
    async redirect({ url, baseUrl }) {
      // Optional: still log for debugging
      console.log("Redirecting after login:", url);

      // If coming from sign-in or callback, go to /dashboard
      if (url.includes("/api/auth/callback") || url.includes("/auth/login")) {
        return `${baseUrl}/dashboard`;
      }

      // Otherwise, keep the normal behavior (stay on-site)
      if (url.startsWith(baseUrl)) return url;

      // Fallback
      return `${baseUrl}/dashboard`;
    },
  },

  pages: {
    signIn: "/auth/login",
  },
};
