import { prisma } from "@/config/prisma";
import { cloudinary } from "@/config/cloudinary";
import { AppError } from "@/utils/AppError";

type CloudinaryUploadResult = {
  path: string; // multer-storage-cloudinary-v2 sets this to the secure_url
  filename: string; // public_id
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  originalname?: string;
};

export async function recordUploadedAsset(file: CloudinaryUploadResult, uploadedById?: string) {
  return prisma.mediaAsset.create({
    data: {
      url: file.path,
      publicId: file.filename,
      format: file.format ?? null,
      width: file.width ?? null,
      height: file.height ?? null,
      bytes: file.bytes ?? null,
      originalName: file.originalname ?? null,
      uploadedById: uploadedById ?? null,
    },
  });
}

export async function listMedia(page: number, pageSize: number) {
  const [items, total] = await Promise.all([
    prisma.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.mediaAsset.count(),
  ]);
  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function deleteMedia(id: string) {
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) throw AppError.notFound("Media asset not found");

  // Best-effort remote delete — if Cloudinary errors (e.g. already gone),
  // still remove the local record so the library doesn't show a dead row.
  try {
    await cloudinary.uploader.destroy(asset.publicId);
  } catch (err) {
    console.error(`[media] failed to delete Cloudinary asset ${asset.publicId}:`, err);
  }

  await prisma.mediaAsset.delete({ where: { id } });
}
