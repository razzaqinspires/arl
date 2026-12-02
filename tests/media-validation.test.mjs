import test from "node:test";
import assert from "node:assert/strict";
import { validateMediaFile, MAX_FILE_BYTES } from "../lib/media-validation.mjs";

test("accepts supported JPEG file with matching signature", () => {
  assert.deepEqual(validateMediaFile({
    name: "image.jpg", type: "image/jpeg", size: 3,
    bytes: [0xff, 0xd8, 0xff],
  }), { ok: true });
});

test("rejects a file larger than four megabytes", () => {
  assert.equal(validateMediaFile({
    name: "large.jpg", type: "image/jpeg", size: MAX_FILE_BYTES + 1,
  }).reason, "file-too-large");
});

test("rejects unsupported media types", () => {
  assert.equal(validateMediaFile({
    name: "vector.svg", type: "image/svg+xml", size: 10,
  }).reason, "unsupported-type");
});

test("rejects mismatched extension and MIME", () => {
  assert.equal(validateMediaFile({
    name: "image.png", type: "image/jpeg", size: 10,
  }).reason, "extension-mismatch");
});

test("rejects invalid file signatures", () => {
  assert.equal(validateMediaFile({
    name: "image.jpg", type: "image/jpeg", size: 3,
    bytes: [0, 1, 2],
  }).reason, "signature-mismatch");
});

test("rejects empty files", () => {
  assert.equal(validateMediaFile({
    name: "empty.jpg", type: "image/jpeg", size: 0,
  }).reason, "empty-file");
});
