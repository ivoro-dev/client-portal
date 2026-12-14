import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getMe, type Me } from "@/lib/core";
import { gate } from "./flow";
import { SESSION_COOKIE } from "./session";

/** One Core call per request, shared by the page gate and the demo banner. */
export const meOnce = cache((token?: string) => getMe(token));

export const sessionToken = async () => (await cookies()).get(SESSION_COOKIE)?.value || undefined;

/** Every protected page starts here, inside <Suspense>. Redirects on its own; `error` means Core did not answer. */
export async function requireClient(page: "home" | "welcome"): Promise<{ me: Me } | { error: string }> {
  const token = await sessionToken();
  if (!token) redirect("/login");

  const next = gate(await meOnce(token), page);
  if ("redirect" in next) redirect(next.redirect);
  return next;
}
