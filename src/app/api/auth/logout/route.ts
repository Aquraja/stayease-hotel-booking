import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ message: "Signed out" });
  const sessionCookieNames = request.cookies.getAll()
    .map((cookie) => cookie.name)
    .filter((name) => /^(?:__Secure-)?authjs\.session-token(?:\.\d+)?$/.test(name));
  for (const name of new Set([
    ...sessionCookieNames,
    "authjs.session-token",
    "__Secure-authjs.session-token"
  ])) {
    response.cookies.set(name, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: name.startsWith("__Secure-"),
      path: "/",
      expires: new Date(0)
    });
  }
  return response;
}
