import { cookies } from "next/headers";

// MVP identity: a display name in a cookie. Replace with real auth (Supabase Auth,
// Clerk, Sign in with Apple) before inviting real users.
const COOKIE = "hn_user";

export async function currentUser(): Promise<string | null> {
  const jar = await cookies();
  const v = jar.get(COOKIE)?.value;
  return v && /^[a-z0-9_]{2,24}$/.test(v) ? v : null;
}

export function normalizeName(raw: string) {
  return raw.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24);
}

export const SESSION_COOKIE = COOKIE;

export function isAdmin(user: string | null) {
  if (!user) return false;
  const admins = (process.env.ADMIN_USERS ?? "trill").split(",").map((s) => s.trim().toLowerCase());
  return admins.includes(user);
}
