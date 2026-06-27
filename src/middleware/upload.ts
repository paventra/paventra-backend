import multer from "multer";
import { CloudinaryStorage, CloudinaryStorageOptions } from "multer-storage-cloudinary-v2";
import { cloudinary } from "@/config/cloudinary";
import { env } from "@/config/env";
import { AppError } from "@/utils/AppError";

const ALLOWED_FORMATS = ["jpg", "jpeg", "png", "webp"];

// multer-storage-cloudinary-v2 declares its own narrower structural type for
// the `cloudinary` option (matching only the methods it actually calls), which
// doesn't line up 1:1 with the real SDK's more specific return types. This is
// a declaration mismatch between two independently-typed packages, not a
// runtime issue — the real cloudinary v2 client satisfies the fork's
// requirements at runtime. Asserting through `unknown` at this one boundary
// keeps the rest of the file (and every other consumer of `cloudinary`)
// fully typed against the real SDK.
const cloudinaryForStorage = cloudinary as unknown as CloudinaryStorageOptions["cloudinary"];

const storage = env.cloudinary.configured
  ? new CloudinaryStorage({
      cloudinary: cloudinaryForStorage,
      params: {
        folder: "paventra",
        allowed_formats: ALLOWED_FORMATS,
        // Cap the largest dimension so a single oversized phone photo
        // doesn't blow up storage/bandwidth; Cloudinary handles further
        // responsive resizing per-request via transformation URLs.
        transformation: [{ width: 2400, height: 2400, crop: "limit" }],
      },
    })
  : multer.memoryStorage(); // fallback so the server still boots without Cloudinary configured

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files (jpg, png, webp) are allowed"));
    }
    cb(null, true);
  },
});

export function requireCloudinaryConfigured(_req: unknown, _res: unknown, next: (err?: unknown) => void) {
  if (!env.cloudinary.configured) {
    return next(
      AppError.badRequest(
        "Media uploads are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET."
      )
    );
  }
  next();
}
