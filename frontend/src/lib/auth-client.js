import { createAuthClient } from "better-auth/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const authClient = createAuthClient({ baseURL: API_URL });
export const { signIn, signUp, signOut } = authClient;

export async function getSession() {
  try {
    const res = await fetch(`${API_URL}/api/auth/get-session`, { credentials: "include" });
    if (!res.ok) return null;
    return await res.json() ?? null;
  } catch { return null; }
}
