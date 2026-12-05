// The portal's cookie rules. No imports: the proxy uses this too.
// A cookie only means "was logged in". Core's answer to /me decides who is.

export const SESSION_COOKIE = "ivoro_portal";

/** `expiresAt` is the session's own end, as Core sends it. */
export const cookieOptions = (expiresAt: string, production: boolean) => ({
  httpOnly: true as const,
  sameSite: "lax" as const,
  secure: production,
  path: "/",
  expires: new Date(expiresAt),
});

/** Turns away visitors with no cookie. /dev pages exist only outside production. */
export function needsLogin(pathname: string, hasCookie: boolean, production: boolean) {
  if (hasCookie || pathname === "/login" || pathname === "/logout") return false;
  return production || !pathname.startsWith("/dev/");
}
