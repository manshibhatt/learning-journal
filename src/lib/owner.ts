// "Owner mode": visitors can read, only the owner can add/edit/delete.
// This is not a user system. There is one password, kept in ADMIN_PASSWORD.
import "server-only"; // build fails if a Client Component imports this file

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const OWNER_COOKIE = "owner";

function getPassword(): string {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD is not set in .env");
  return password;
}

// The cookie doesn't hold the password itself. It holds a "signature"
// made from the password. Nobody can make a valid one without knowing it,
// and changing the password logs everyone out.
export function ownerToken(): string {
  return createHmac("sha256", getPassword()).update("owner").digest("hex");
}

// Compare secrets in constant time, so the time taken doesn't hint
// at how many characters were right.
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function isCorrectPassword(input: string): boolean {
  return safeEqual(input, getPassword());
}

// Is the current visitor the owner? Reads the request's cookies,
// so (like params) it must be used inside <Suspense>.
export async function isOwner(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(OWNER_COOKIE)?.value;
  return token !== undefined && safeEqual(token, ownerToken());
}

// Call at the top of every Server Action that changes data.
export async function requireOwner(): Promise<void> {
  if (!(await isOwner())) {
    throw new Error("Only the owner can change entries.");
  }
}
