import { NextResponse } from "next/server";
import { createSessionValue, creatorCookie, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { password?: unknown };
    if (typeof body.password !== "string" || body.password.length > 256 || !verifyPassword(body.password)) {
      return NextResponse.json({ error: "Kredensial tidak valid." }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set(creatorCookie.name, createSessionValue(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: creatorCookie.maxAge,
    });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Autentikasi gagal.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
