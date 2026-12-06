"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OWNER_COOKIE, isCorrectPassword, ownerToken } from "@/lib/owner";

export type LoginState = { error?: string };

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");

  if (!isCorrectPassword(password)) {
    return { error: "Wrong password." };
  }

  const cookieStore = await cookies();
  cookieStore.set(OWNER_COOKIE, ownerToken(), {
    httpOnly: true, // JavaScript in the browser can't read it
    secure: process.env.NODE_ENV === "production", // HTTPS only when online
    sameSite: "lax", // not sent on requests from other websites
    maxAge: 60 * 60 * 24 * 30, // 30 days, in seconds
    path: "/",
  });

  redirect("/entries");
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(OWNER_COOKIE);
  redirect("/");
}
