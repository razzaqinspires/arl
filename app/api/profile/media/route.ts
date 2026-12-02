import { NextResponse } from "next/server";
import { isCreator } from "@/lib/auth";
import { saveProfileAsset } from "@/lib/github-store";
import { validateMediaFile, MAX_FILE_BYTES } from "@/lib/media-validation.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  if (!(await isCreator())) return NextResponse.json({ error: "Sesi creator diperlukan." }, { status: 401 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    const kind = form.get("kind");
    if (!(file instanceof File)) return NextResponse.json({ error: "Pilih file gambar." }, { status: 400 });
    if (kind !== "avatar" && kind !== "cover") return NextResponse.json({ error: "Jenis aset profil tidak valid." }, { status: 400 });
    if (file.size > MAX_FILE_BYTES) return NextResponse.json({ error: "Maksimal 4 MB per gambar." }, { status: 413 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const validation = validateMediaFile({ name: file.name, type: file.type, size: file.size, bytes: buffer });
    if (!validation.ok) return NextResponse.json({ error: "Format gambar harus JPG, PNG, atau WebP dengan signature yang valid." }, { status: 415 });
    const extension = EXTENSIONS[file.type];
    if (!extension) return NextResponse.json({ error: "Format gambar tidak didukung." }, { status: 415 });
    const asset = await saveProfileAsset(file, buffer, extension, kind);
    return NextResponse.json({ ok: true, asset }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload aset profil gagal.";
    console.error("[ARL profile media] upload failed", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
