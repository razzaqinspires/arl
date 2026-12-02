export declare function validateMediaFile(file: {
  name: string;
  type: string;
  size: number;
  bytes?: Uint8Array | number[];
}): { ok: true } | { ok: false; reason: string };
export declare const MAX_FILE_BYTES: number;
