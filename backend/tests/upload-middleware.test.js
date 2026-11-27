const test = require("node:test");
const assert = require("node:assert/strict");
const { isAllowedImage } = require("../src/middleware/upload.middleware");

test("accepts supported image MIME types, including modern phone formats", () => {
  for (const mimetype of [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
    "image/heic",
    "image/heif",
  ]) {
    assert.equal(isAllowedImage({ mimetype, originalname: "image.bin" }), true, mimetype);
  }
});

test("uses a supported image extension when the browser omits the MIME type", () => {
  for (const originalname of ["photo.jpg", "photo.avif", "photo.heic", "photo.heif"]) {
    assert.equal(isAllowedImage({ mimetype: "", originalname }), true, originalname);
  }
});

test("rejects documents and unknown file types", () => {
  assert.equal(isAllowedImage({ mimetype: "application/pdf", originalname: "document.pdf" }), false);
  assert.equal(isAllowedImage({ mimetype: "", originalname: "payload.exe" }), false);
  assert.equal(isAllowedImage({ mimetype: "application/pdf", originalname: "fake.jpg" }), false);
});
