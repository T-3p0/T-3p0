import crypto from "node:crypto";

// MVP identity: a username in a signed cookie. Replace with real auth (Supabase Auth,
// Clerk, Sign in with Apple) before inviting real users: today anyone can pick any
// non-admin username.
const COOKIE = "hn_user";
export const SESSION_COOKIE = COOKIE;

// Without SESSION_SECRET a random one is made per server start (everyone is signed out on restart).
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

function sign(name: string) {
  return crypto.createHmac("sha256", SECRET).update(name).digest("base64url");
}

export function sessionValue(name: string) {
  return `${name}.${sign(name)}`;
}

/** Returns the username if the cookie is well-formed and its signature matches. */
export function verifySession(value: string | undefined): string | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot < 0) return null;
  const name = value.slice(0, dot);
  const mac = Buffer.from(value.slice(dot + 1));
  const expected = Buffer.from(sign(name));
  if (mac.length !== expected.length || !crypto.timingSafeEqual(mac, expected)) return null;
  return /^[a-z0-9_]{2,24}$/.test(name) ? name : null;
}

export function normalizeName(raw: string) {
  return raw.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24);
}

export function adminNames() {
  return (process.env.ADMIN_USERS ?? "trill").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export function isAdmin(user: string | null) {
  return !!user && adminNames().includes(user);
}

/**
 * Admin usernames need ADMIN_PASSWORD. In local development with no password set they're
 * allowed so you can try the review queue; in production they're refused until one is set.
 */
export function adminLoginAllowed(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return process.env.NODE_ENV !== "production";
  const a = Buffer.from(password), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Only same-site paths, so the login form can't bounce people to another website. */
export function safeNext(raw: unknown) {
  const next = String(raw ?? "");
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}
