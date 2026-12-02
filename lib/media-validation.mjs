const MAX_FILE_BYTES = 4 * 1024 * 1024;

const ALLOWED = new Map([
  ["image/jpeg", { extensions: [".jpg", ".jpeg"], signatures: [[0xff, 0xd8, 0xff]] }],
  ["image/png", { extensions: [".png"], signatures: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]] }],
  ["image/webp", { extensions: [".webp"], signatures: [[0x52, 0x49, 0x46, 0x46]] }],
  ["video/mp4", { extensions: [".mp4", ".m4v"], signatures: [] }],
  ["audio/mpeg", { extensions: [".mp3"], signatures: [[0x49, 0x44, 0x33]] }],
  ["audio/wav", { extensions: [".wav"], signatures: [[0x52, 0x49, 0x46, 0x46]] }],
]);

export function validateMediaFile(file) {
  if (!file || typeof file !== "object") return { ok: false, reason: "invalid-file" };
  if (!Number.isFinite(file.size) || file.size <= 0) return { ok: false, reason: "empty-file" };
  if (file.size > MAX_FILE_BYTES) return { ok: false, reason: "file-too-large" };
  const rule = ALLOWED.get(String(file.type || "").toLowerCase());
  if (!rule) return { ok: false, reason: "unsupported-type" };
  const name = String(file.name || "").toLowerCase();
  if (!rule.extensions.some((ext) => name.endsWith(ext))) return { ok: false, reason: "extension-mismatch" };
  if (rule.signatures.length && file.bytes) {
    const bytes = Array.from(file.bytes).slice(0, 12);
    if (!rule.signatures.some((sig) => sig.every((v, i) => bytes[i] === v))) {
      return { ok: false, reason: "signature-mismatch" };
    }
  }
  return { ok: true };
}

export { MAX_FILE_BYTES };
