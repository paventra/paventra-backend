import { Request, Response } from "express";
import { CloudinaryFile } from "multer-storage-cloudinary-v2";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, created, noContent, paginatedMeta } from "@/utils/response";
import { AppError } from "@/utils/AppError";
import * as mediaService from "./media.service";

export const uploadMedia = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw AppError.badRequest("No file uploaded");
  // multer-storage-cloudinary-v2 attaches Cloudinary's response fields (path,
  // filename, format, bytes, etc — see its CloudinaryFile type) onto req.file.
  const file = req.file as unknown as CloudinaryFile;
  const asset = await mediaService.recordUploadedAsset(file, req.user?.sub);
  return created(res, asset);
});

export const uploadMultipleMedia = asyncHandler(async (req: Request, res: Response) => {
  const files = (req.files as Express.Multer.File[]) ?? [];
  if (files.length === 0) throw AppError.badRequest("No files uploaded");

  const assets = await Promise.all(
    files.map((f) => mediaService.recordUploadedAsset(f as unknown as CloudinaryFile, req.user?.sub))
  );
  return created(res, assets);
});

export const listMedia = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 24));
  const result = await mediaService.listMedia(page, pageSize);
  return ok(res, result.items, paginatedMeta(result.total, result.page, result.pageSize));
});

export const deleteMedia = asyncHandler(async (req: Request, res: Response) => {
  await mediaService.deleteMedia(req.params.id);
  return noContent(res);
});
