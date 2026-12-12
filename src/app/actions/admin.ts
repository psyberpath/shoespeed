"use server";

import { redirect } from "next/navigation";
import { endAdminSession, startAdminSession, verifyPin } from "@/lib/auth";

export type LoginState = { error?: string };

export async function loginWithPin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const pin = String(formData.get("pin") ?? "").trim();

  if (!verifyPin(pin)) {
    return { error: "Wrong PIN. Try again." };
  }

  await startAdminSession();
  redirect("/admin");
}

export async function logoutAdmin(): Promise<void> {
  await endAdminSession();
  redirect("/admin");
}
