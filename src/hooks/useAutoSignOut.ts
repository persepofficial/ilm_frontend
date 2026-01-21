// src/hooks/useAutoSignOut.ts
"use client";

import { useEffect } from "react";
import { signOut, useSession } from "next-auth/react";

export function useAutoSignOut() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (!session) return;

    // 1️⃣ Auto sign-out if refresh token failed
    if (session.error === "RefreshAccessTokenError") {
      console.warn("🔒 Token refresh failed, signing out...");
      signOut({ callbackUrl: "/auth/login" });
    }

    // 2️⃣ Auto sign-out if token expired
    const expiry = session.expires ? new Date(session.expires).getTime() : null;
    const now = Date.now();

    if (expiry && now > expiry) {
      console.warn("🔒 Session expired, signing out...");
      signOut({ callbackUrl: "/auth/login" });
    }
  }, [session, status]);
}
