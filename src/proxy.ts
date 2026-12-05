import { NextResponse, type NextRequest } from "next/server";
import { needsLogin, SESSION_COOKIE } from "@/features/auth/session";

// Turns away visitors with no cookie. Whether the cookie's session is still good is Core's answer, asked by each
// page (features/auth/current.ts). Never redirect away from /login here: a dead cookie would loop.
export function proxy(request: NextRequest) {
  const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  if (needsLogin(request.nextUrl.pathname, hasCookie, process.env.NODE_ENV === "production")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/).*)"],
};
