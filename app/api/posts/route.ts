import { NextResponse } from "next/server";
import { isCreator } from "@/lib/auth";
import { databaseConfigured, listPublicPosts, publishPost } from "@/lib/github-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 20), 1), 50);
    const posts = await listPublicPosts(limit);
    return NextResponse.json({
      posts,
      stats: { works: posts.length, followers: 0, following: 0 },
      database: databaseConfigured(),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[ARL GitHub database] read failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ posts: [], database: false, error: "Repository database tidak dapat dibaca." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await isCreator())) return NextResponse.json({ error: "Masuk sebagai creator untuk menerbitkan karya." }, { status: 401 });
  try {
    const body = await request.json() as { caption?: unknown; category?: unknown; mediaIds?: unknown[] };
    const caption = typeof body.caption === "string" ? body.caption.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "Karya Visual";
    const mediaIds = Array.isArray(body.mediaIds)
      ? body.mediaIds.filter((value): value is string => typeof value === "string").slice(0, 6)
      : [];
    const categories = new Set(["Karya Visual", "Catatan Ide", "Eksperimen UI", "Audio", "Video", "Fotografi", "Cerita"]);
    if (!caption && mediaIds.length === 0) return NextResponse.json({ error: "Tambahkan caption atau setidaknya satu media." }, { status: 400 });
    if (caption.length > 5000) return NextResponse.json({ error: "Caption maksimal 5.000 karakter." }, { status: 400 });
    if (!categories.has(category)) return NextResponse.json({ error: "Kategori tidak dikenal." }, { status: 400 });
    if (mediaIds.length > 6) return NextResponse.json({ error: "Maksimal enam media per post." }, { status: 400 });
    const post = await publishPost({ caption, category, mediaIds });
    return NextResponse.json({ ok: true, id: post.id }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Publikasi gagal.";
    console.error("[ARL GitHub database] publish failed", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
