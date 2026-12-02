import { NextResponse } from "next/server";
import { isCreator } from "@/lib/auth";
import { saveStagedMedia } from "@/lib/github-store";
import { inspectMedia, MAX_MEDIA_BYTES } from "@/lib/media-validation.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!(await isCreator())) return NextResponse.json({ error: "Sesi creator diperlukan." }, { status: 401 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Pilih satu file media." }, { status: 400 });
    if (file.size > MAX_MEDIA_BYTES) return NextResponse.json({ error: "Maksimal 4 MB per file." }, { status: 413 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const validation = inspectMedia({ mimeType: file.type, buffer, size: file.size });
    if (!validation.ok) return NextResponse.json({ error: validation.error }, { status: 415 });
    const media = await saveStagedMedia(file, buffer, validation.extension);
    return NextResponse.json({ ok: true, media }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload gagal.";
    console.error("[ARL GitHub database] media upload failed", message);
    const status = /belum dikonfigurasi|tidak valid|signature|MIME|ukuran|format/i.test(message) ? 400 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
