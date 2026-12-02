import { NextResponse } from "next/server";
import { isCreator } from "@/lib/auth";
import { getCreatorProfile, updateCreatorProfile } from "@/lib/github-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ profile: await getCreatorProfile() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[ARL profile] read failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Profil tidak dapat dibaca." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await isCreator())) return NextResponse.json({ error: "Masuk sebagai creator untuk mengubah profil." }, { status: 401 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const profile = await updateCreatorProfile({
      displayName: typeof body.displayName === "string" ? body.displayName : "",
      handle: typeof body.handle === "string" ? body.handle : "",
      bio: typeof body.bio === "string" ? body.bio : "",
      role: typeof body.role === "string" ? body.role : "",
      location: typeof body.location === "string" ? body.location : "",
      website: typeof body.website === "string" ? body.website : "",
      joinedAt: typeof body.joinedAt === "string" ? body.joinedAt : "December 2026",
      avatarUrl: typeof body.avatarUrl === "string" ? body.avatarUrl : "",
      coverUrl: typeof body.coverUrl === "string" ? body.coverUrl : "",
      coverTheme: typeof body.coverTheme === "string" ? body.coverTheme : "aurora",
    });
    return NextResponse.json({ ok: true, profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Profil gagal disimpan.";
    console.error("[ARL profile] write failed", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
