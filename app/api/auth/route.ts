import { NextResponse } from "next/server";
import { security } from "@/config";
import {
  ADMIN_COOKIE,
  GUEST_COOKIE,
  HttpError,
  readJson,
  tokenMatches,
  withRoute,
} from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = withRoute({ name: "auth", rateLimitMax: 20 }, async ({ request }) => {
  const body = await readJson<{ token?: string; guest?: boolean }>(request);
  if (body.guest === true) {
    const res = NextResponse.json({ guest: true });
    res.cookies.set(GUEST_COOKIE, "1", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  }
  if (!security.authEnabled) {
    if (security.production) throw new HttpError(401, "admin access is not configured");
    return NextResponse.json({ authed: true, authEnabled: false });
  }
  const token = body.token;
  if (!token || !tokenMatches(token)) {
    throw new HttpError(401, "invalid token");
  }
  const res = NextResponse.json({ authed: true, authEnabled: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
});

export const DELETE = withRoute({ name: "auth" }, async () => {
  const res = NextResponse.json({ authed: false });
  res.cookies.delete(ADMIN_COOKIE);
  res.cookies.delete(GUEST_COOKIE);
  return res;
});
