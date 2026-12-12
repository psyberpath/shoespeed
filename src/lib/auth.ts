import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";
const COOKIE_MAX_AGE = 60 * 60 * 8; // one hangout shift

function sessionSecret(): string {
  return process.env.SESSION_SECRET ?? "shoe-speed-hangout-dev-secret";
}

/** Cookie value proving the admin entered the correct PIN. */
function makeSessionToken(): string {
  return createHmac("sha256", sessionSecret()).update("admin-session-v1").digest("hex");
}

export function verifyPin(pin: string): boolean {
  const expected = process.env.ADMIN_PIN;
  if (!expected || !/^\d{4}$|^\d{6}$/.test(pin)) return false;

  const a = Buffer.from(pin);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function startAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, makeSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export async function endAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const expected = makeSessionToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
