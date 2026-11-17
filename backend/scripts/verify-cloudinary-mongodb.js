const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const User = require("../src/models/user.model");
const Experience = require("../src/models/experience.model");
const Memory = require("../src/models/memory.model");
const ImageAsset = require("../src/models/image-asset.model");
const cloudinary = require("../src/config/cloudinary");
const {
  assertCloudinaryConfigured,
  deleteFromCloudinary,
} = require("../src/services/cloudinary.service");

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j2ioAAAAASUVORK5CYII=",
  "base64"
);
const passed = [];

const check = (condition, message) => {
  assert.ok(condition, message);
  passed.push(message);
  console.log(`PASS ${message}`);
};

async function main() {
  const mongoUri = process.env.MONGODB_URI || process.env.DATABASE_URL || process.env.MONGO_URI;
  if (!mongoUri) throw new Error("Set MONGODB_URI (or DATABASE_URL) in backend/.env before running this integration check.");

  assertCloudinaryConfigured();
  const missingKey = process.env.CLOUDINARY_API_KEY;
  delete process.env.CLOUDINARY_API_KEY;
  let missingConfigMessage = "";
  try {
    assertCloudinaryConfigured();
  } catch (error) {
    missingConfigMessage = error.message;
  } finally {
    process.env.CLOUDINARY_API_KEY = missingKey;
  }
  check(missingConfigMessage.includes("CLOUDINARY_API_KEY"), "Missing Cloudinary configuration fails with a clear key name");

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 12000 });
  check(mongoose.connection.readyState === 1, "MongoDB connects");

  const ping = await cloudinary.api.ping();
  check(ping.status === "ok", "Cloudinary credentials authenticate successfully");

  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const user = await User.create({
    name: "Cloudinary Integration Check",
    email: `cloudinary-check-${suffix}@echo.test`,
    googleId: `cloudinary-check-${suffix}`,
    role: "admin",
  });
  const token = jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: "5m" });
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  let experienceId = "";
  let memoryId = "";
  let uploadedPublicId = "";
  let memoryPublicId = "";
  let profilePublicId = "";
  let libraryAssetId = "";
  let libraryPublicId = "";
  const multipleAssetIds = [];
  const multiplePublicIds = [];
  let failedSavePublicId = "";
  const originalCreate = Experience.create;
  const originalUploadStream = cloudinary.uploader.upload_stream;

  try {
    // Simulate a MongoDB write failure after Cloudinary upload and capture only the temporary public ID.
    cloudinary.uploader.upload_stream = function (options, callback) {
      return originalUploadStream.call(this, options, (error, result) => {
        if (result?.public_id) failedSavePublicId = result.public_id;
        callback(error, result);
      });
    };
    Experience.create = async () => {
      throw new Error("Simulated MongoDB persistence failure");
    };
    const invalidForm = new FormData();
    invalidForm.set("name", `Rollback check ${suffix}`);
    invalidForm.set("description", "Persistence rollback test");
    invalidForm.set("price", "100");
    invalidForm.set("duration", "1");
    invalidForm.set("location", "Cairo");
    invalidForm.set("moods", JSON.stringify(["History"]));
    invalidForm.set("category", "Historical");
    invalidForm.set("images", new Blob([png], { type: "image/png" }), "rollback.png");
    const invalidResponse = await fetch(`${baseUrl}/experiences`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: invalidForm,
    });
    Experience.create = originalCreate;
    check(invalidResponse.status === 500 && Boolean(failedSavePublicId), "Simulated MongoDB save failure occurs after the Cloudinary upload");
    let rolledBackAssetExists = true;
    try {
      await cloudinary.api.resource(failedSavePublicId, { resource_type: "image" });
    } catch (error) {
      rolledBackAssetExists = error.error?.http_code !== 404;
    }
    check(!rolledBackAssetExists, "Cloudinary asset is rolled back when MongoDB persistence fails");
    cloudinary.uploader.upload_stream = originalUploadStream;

    const form = new FormData();
    form.set("name", `Cloudinary E2E ${suffix}`);
    form.set("description", "Temporary image integration record");
    form.set("price", "100");
    form.set("duration", "1");
    form.set("location", "Cairo");
    form.set("moods", JSON.stringify(["History"]));
    form.set("category", "Historical");
    form.set("images", new Blob([png], { type: "image/png" }), "integration.png");
    const createResponse = await fetch(`${baseUrl}/experiences`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const createBody = await createResponse.json();
    check(createResponse.status === 201, "Multipart experience upload succeeds through the Express API");

    const experience = createBody.data.experience;
    experienceId = experience._id;
    uploadedPublicId = experience.imageAssets?.[0]?.publicId;
    check(
      experience.images?.[0]?.startsWith("https://res.cloudinary.com/") &&
        experience.imageAssets?.[0]?.url === experience.images[0] &&
        Boolean(uploadedPublicId),
      "MongoDB stores the Cloudinary secure URL and public ID while preserving the images URL array"
    );

    const getResponse = await fetch(`${baseUrl}/experiences/admin/${experienceId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const getBody = await getResponse.json();
    check(
      getResponse.status === 200 && getBody.data.experience.imageAssets?.[0]?.publicId === uploadedPublicId,
      "GET experience returns the saved Cloudinary image reference"
    );

    const imageResponse = await fetch(experience.images[0]);
    check(imageResponse.ok && imageResponse.headers.get("content-type")?.startsWith("image/"), "Cloudinary secure URL serves the uploaded image");

    const blockedDelete = await fetch(`${baseUrl}/upload?publicId=${encodeURIComponent(uploadedPublicId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    check(blockedDelete.status === 409, "Cloudinary deletion refuses an image still referenced in MongoDB");

    const memoryForm = new FormData();
    memoryForm.set("experience", experienceId);
    memoryForm.set("title", `Cloudinary memory ${suffix}`);
    memoryForm.set("description", "Temporary memory image integration record");
    memoryForm.set("rating", "5");
    memoryForm.set("image", new Blob([png], { type: "image/png" }), "memory.png");
    const memoryResponse = await fetch(`${baseUrl}/memories`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: memoryForm,
    });
    const memoryBody = await memoryResponse.json();
    memoryId = memoryBody.data?.memory?._id;
    memoryPublicId = memoryBody.data?.memory?.imageAssets?.[0]?.publicId;
    check(
      memoryResponse.status === 201 && memoryBody.data.memory.images[0]?.startsWith("https://res.cloudinary.com/") && Boolean(memoryPublicId),
      "Memory upload stores its secure URL and Cloudinary public ID in MongoDB"
    );
    const memoryGetResponse = await fetch(`${baseUrl}/memories/${memoryId}`);
    const memoryGetBody = await memoryGetResponse.json();
    check(
      memoryGetResponse.status === 200 && memoryGetBody.data.memory.imageAssets?.[0]?.publicId === memoryPublicId,
      "GET memory returns its persisted Cloudinary image reference"
    );

    const profileForm = new FormData();
    profileForm.set("image", new Blob([png], { type: "image/png" }), "profile.png");
    const profileResponse = await fetch(`${baseUrl}/users/update-me-image`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: profileForm,
    });
    const profileBody = await profileResponse.json();
    profilePublicId = profileBody.data?.user?.imagePublicId;
    check(
      profileResponse.status === 200 && profileBody.data.user.image?.startsWith("https://res.cloudinary.com/") && Boolean(profilePublicId),
      "Profile image upload stores the secure URL and Cloudinary public ID in MongoDB"
    );

    const badForm = new FormData();
    badForm.set("name", `Rejected file ${suffix}`);
    badForm.set("description", "Invalid MIME test");
    badForm.set("price", "100");
    badForm.set("duration", "1");
    badForm.set("location", "Cairo");
    badForm.set("moods", JSON.stringify(["History"]));
    badForm.set("category", "Historical");
    badForm.set("images", new Blob(["not an image"], { type: "text/plain" }), "invalid.txt");
    const badFileResponse = await fetch(`${baseUrl}/experiences`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: badForm,
    });
    check(badFileResponse.status === 400, "Non-image MIME type is rejected before Cloudinary upload");

    const tooLargeForm = new FormData();
    tooLargeForm.set("images", new Blob([Buffer.alloc(5 * 1024 * 1024 + 1)], { type: "image/png" }), "large.png");
    const largeResponse = await fetch(`${baseUrl}/upload/single`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: tooLargeForm,
    });
    check(largeResponse.status === 400, "Images larger than 5 MB are rejected by Multer");

    const libraryForm = new FormData();
    libraryForm.set("image", new Blob([png], { type: "image/png" }), "library.png");
    const libraryResponse = await fetch(`${baseUrl}/upload/single`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: libraryForm,
    });
    const libraryBody = await libraryResponse.json();
    libraryAssetId = libraryBody.data?.assetId;
    libraryPublicId = libraryBody.data?.publicId;
    const savedAsset = libraryAssetId ? await ImageAsset.findById(libraryAssetId) : null;
    check(
      libraryResponse.status === 200 && savedAsset?.url === libraryBody.data.url && savedAsset?.publicId === libraryPublicId,
      "Standalone upload saves URL and public ID in the MongoDB image asset collection"
    );
    const libraryDeleteResponse = await fetch(`${baseUrl}/upload?publicId=${encodeURIComponent(libraryPublicId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    check(libraryDeleteResponse.ok && !(await ImageAsset.findById(libraryAssetId)), "Standalone image deletion removes both Cloudinary asset and MongoDB image asset record");
    libraryAssetId = "";
    libraryPublicId = "";

    const multipleForm = new FormData();
    multipleForm.append("images", new Blob([png], { type: "image/png" }), "first.png");
    multipleForm.append("images", new Blob([png], { type: "image/png" }), "second.png");
    const multipleResponse = await fetch(`${baseUrl}/upload/multiple`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: multipleForm,
    });
    const multipleBody = await multipleResponse.json();
    for (const asset of multipleBody.data?.details || []) {
      multipleAssetIds.push(asset.assetId);
      multiplePublicIds.push(asset.publicId);
    }
    const multipleCount = await ImageAsset.countDocuments({ _id: { $in: multipleAssetIds } });
    check(multipleResponse.status === 200 && multipleBody.results === 2 && multipleCount === 2, "Multiple upload saves each Cloudinary reference in MongoDB");
  } finally {
    cloudinary.uploader.upload_stream = originalUploadStream;
    Experience.create = originalCreate;
    if (experienceId) await Experience.findByIdAndDelete(experienceId);
    if (memoryId) await Memory.findByIdAndDelete(memoryId);
    if (profilePublicId) await User.findByIdAndUpdate(user._id, { image: null, imagePublicId: null });
    for (const publicId of [uploadedPublicId, memoryPublicId, profilePublicId, ...multiplePublicIds]) {
      if (!publicId) continue;
      const deleted = await fetch(`${baseUrl}/upload?publicId=${encodeURIComponent(publicId)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      check(deleted.ok, "Unreferenced Cloudinary image deletion succeeds");
    }
    if (libraryAssetId) await ImageAsset.findByIdAndDelete(libraryAssetId);
    for (const assetId of multipleAssetIds) await ImageAsset.findByIdAndDelete(assetId);
    if (libraryPublicId) await deleteFromCloudinary(libraryPublicId).catch(() => {});
    for (const publicId of multiplePublicIds) await deleteFromCloudinary(publicId).catch(() => {});
    if (failedSavePublicId) await deleteFromCloudinary(failedSavePublicId).catch(() => {});
    await User.findByIdAndDelete(user._id);
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  }

  console.log(`Cloudinary/MongoDB integration checks passed: ${passed.length}`);
}

main().catch(async (error) => {
  console.error(`Cloudinary/MongoDB integration check failed: ${error.message}`);
  if (mongoose.connection.readyState) await mongoose.disconnect();
  process.exitCode = 1;
});
