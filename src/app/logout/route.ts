import { NextResponse, type NextRequest } from "next/server";

import { destroySession } from "@/lib/auth/session";

/**
 * Hard sign-out with cookie cleanup.
 *
 * Page guards send visitors here (instead of straight to /login) when the
 * session cookie cannot be matched to a live session row. Clearing the cookie
 * server-side breaks the loop where middleware keeps bouncing a stale but
 * well-formed token between /login and the protected area.
 */
export async function GET(request: NextRequest) {
  await destroySession();

  const next = request.nextUrl.searchParams.get("next");
  const target =
    next && next.startsWith("/") && !next.startsWith("//")
      ? `/login?next=${encodeURIComponent(next)}`
      : "/login";

  return NextResponse.redirect(new URL(target, request.url));
}
