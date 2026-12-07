import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/features/auth/session";
import { getDownloadUrl } from "@/lib/core";

// Asks Core for a 5-minute signed link, then sends the browser to it. The link is never stored or shown.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return new NextResponse(null, { status: 303, headers: { location: "/login" } });

  const result = await getDownloadUrl(token, (await params).id);
  if (!result.ok) {
    const status = result.error.status === 404 ? 404 : result.error.status === 401 ? 401 : 502;
    return new NextResponse(status === 404 ? "File not found." : "Could not get the file. Please try again.", {
      status,
      headers: { "cache-control": "no-store" },
    });
  }
  return new NextResponse(null, { status: 303, headers: { location: result.data.url, "cache-control": "no-store" } });
}
