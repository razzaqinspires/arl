import { NextResponse } from "next/server";
import { isCreator } from "@/lib/auth";
import { listPublicStories, publishStory } from "@/lib/github-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stories = await listPublicStories(40);
    return NextResponse.json({ stories }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[ARL stories] read failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ stories: [], error: "Stories tidak dapat dibaca." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await isCreator())) return NextResponse.json({ error: "Masuk sebagai creator untuk menerbitkan story." }, { status: 401 });
  try {
    const body = await request.json() as { mediaId?: unknown; caption?: unknown };
    if (typeof body.mediaId !== "string" || typeof body.caption !== "string") {
      return NextResponse.json({ error: "Media dan caption story diperlukan." }, { status: 400 });
    }
    if (body.caption.length > 180) return NextResponse.json({ error: "Caption story maksimal 180 karakter." }, { status: 400 });
    const story = await publishStory({ mediaId: body.mediaId, caption: body.caption });
    return NextResponse.json({ ok: true, story }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Publikasi story gagal.";
    console.error("[ARL stories] publish failed", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
