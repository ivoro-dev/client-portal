"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { logout, visitorIp } from "@/lib/core";
import { sessionToken } from "./current";
import { setPasscode, signIn, type FormState } from "./flow";
import { cookieOptions, SESSION_COOKIE } from "./session";

export async function loginAction(_prev: FormState, form: FormData): Promise<FormState> {
  const result = await signIn(form, visitorIp(await headers()));
  if (!result.ok) return result.state;

  const options = cookieOptions(result.expiresAt, process.env.NODE_ENV === "production");
  (await cookies()).set(SESSION_COOKIE, result.token, options);
  redirect(result.to);
}

export async function passcodeAction(_prev: FormState, form: FormData): Promise<FormState> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const result = await setPasscode(token, form);
  if (result.ok) redirect("/");
  if ("state" in result) return result.state;

  (await cookies()).delete(SESSION_COOKIE);
  redirect(result.endedTo);
}

export async function logoutAction() {
  const token = await sessionToken();
  // The cookie goes whatever Core answers: the visitor asked to be logged out of this browser.
  if (token) await logout(token);
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
