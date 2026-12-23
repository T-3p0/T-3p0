import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "./auth";

export * from "./auth";

export async function currentUser(): Promise<string | null> {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

