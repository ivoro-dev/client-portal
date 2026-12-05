import "server-only";
import { changePasscode, login, type CoreError, type CoreResult, type Me } from "@/lib/core";

// What login and the first-login passcode change decide. Cookies and redirects are in actions.ts and current.ts.
// Passcodes are trimmed everywhere, so one pasted from a chat message still works.

export type FormState = { error?: string; username?: string };

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

function explain(error: CoreError, now: Date) {
  if (error.code !== "locked" || !error.retryAt) return error.message;
  const minutes = Math.max(1, Math.ceil((Date.parse(error.retryAt) - now.getTime()) / 60_000)) || 15;
  return `Too many wrong tries. Please try again in about ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

/** Where to send someone whose session is over, or null if the error is not about the session. */
export function endedPath(error: CoreError) {
  if (error.code === "no_session") return "/login" as const;
  if (error.code === "disabled") return "/login?reason=disabled" as const;
  return null;
}

export async function signIn(
  form: FormData,
  ip: string | undefined,
  now = new Date(),
): Promise<{ ok: true; token: string; expiresAt: string; to: "/" | "/welcome" } | { ok: false; state: FormState }> {
  const username = text(form, "username");
  const passcode = text(form, "passcode");
  if (!username || !passcode) {
    return { ok: false, state: { error: "Enter your username and passcode.", username } };
  }

  const result = await login({ username, passcode }, ip);
  if (!result.ok) return { ok: false, state: { error: explain(result.error, now), username } };

  const { token, expiresAt, mustChangePasscode } = result.data;
  return { ok: true, token, expiresAt, to: mustChangePasscode ? "/welcome" : "/" };
}

export async function setPasscode(
  token: string,
  form: FormData,
  now = new Date(),
): Promise<{ ok: true } | { ok: false; state: FormState } | { ok: false; endedTo: string }> {
  const current = text(form, "current");
  const next = text(form, "next");
  const repeat = text(form, "repeat");
  const refuse = (error: string) => ({ ok: false as const, state: { error } });

  if (!current || !next || !repeat) return refuse("Fill in all three fields.");
  if (next !== repeat) return refuse("The two new passcodes don't match.");

  const result = await changePasscode(token, { current, next });
  if (result.ok) return { ok: true };

  const endedTo = endedPath(result.error);
  return endedTo ? { ok: false, endedTo } : refuse(explain(result.error, now));
}

/** What a protected page does with Core's answer to /me. A Core failure is not a logout. */
export function gate(result: CoreResult<Me>, page: "home" | "welcome"): { redirect: string } | { me: Me } | { error: string } {
  if (!result.ok) {
    const ended = endedPath(result.error);
    return ended ? { redirect: ended } : { error: result.error.message };
  }
  const must = result.data.user.mustChangePasscode;
  if (page === "home" && must) return { redirect: "/welcome" };
  if (page === "welcome" && !must) return { redirect: "/" };
  return { me: result.data };
}
