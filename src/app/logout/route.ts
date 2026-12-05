import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/features/auth/session";
import { logout } from "@/lib/core";

// A plain form post, not a Server Action: the browser then loads /login as a new page. After a client-side
// redirect Next keeps the previous page hidden in the document (cacheComponents), client data and all.
export async function POST(request: NextRequest) {
  // A relative Location stays right behind a host that rewrites the address.
  const response = new NextResponse(null, { status: 303, headers: { location: "/login" } });

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  // No cookie, no change: another site's form arrives without it (SameSite=Lax) and must not log anyone out.
  if (token) {
    // The cookie goes whatever Core answers: the visitor asked to be logged out of this browser.
    await logout(token);
    response.cookies.delete(SESSION_COOKIE);
  }
  return response;
}
