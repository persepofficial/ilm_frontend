// purchase-order-bootstrap-ui/src/lib/api.ts
import { signOut } from "next-auth/react";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export async function apiFetch(
  endpoint: string,
  accessToken?: string,
  options: RequestInit = {}
) {
  const baseUrl = API_BASE_URL;

  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
    credentials: "omit",
  });

  // ✅ Handle 401 Unauthorized
  if (response.status === 401) {
    console.warn("🔒 Token expired or unauthorized. Signing out...");
    await signOut({ callbackUrl: "/auth/login" });
    return null;
  }

  // ✅ Handle 204 No Content (DELETE, etc.)
  if (response.status === 204) {
    console.info(`🧹 ${endpoint} returned 204 No Content`);
    return null;
  }

  // ✅ Handle other non-OK responses
  if (!response.ok) {
    const text = await response.text();
    console.error(`HTTP ${response.status}: ${text}`);
    throw new Error(`HTTP ${response.status}: ${text}`);
  }

  // ✅ Safely parse JSON and log
  const result = await response.json();

  console.log("🔐 Fetching:", `${baseUrl}${endpoint}`);
  console.log("Object.fromEntries(headers.entries():", Object.fromEntries(headers.entries()))
  console.log("result:", result)

  return result;
}
