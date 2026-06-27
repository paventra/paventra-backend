import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, created, noContent } from "@/utils/response";
import { resolveImages } from "@/utils/resolveImage";
import * as materialsService from "./materials.service";

export const listMaterials = asyncHandler(async (req: Request, res: Response) => {
  const includeInactive = Boolean(req.query.all) && Boolean(req.user);
  const materials = await materialsService.listMaterials(includeInactive);
  const resolved = await resolveImages(materials.map((m) => [m.image, m.imageQuery]));
  return ok(res, materials.map((m, i) => ({ ...m, resolvedImage: resolved[i] })));
});

export const createMaterial = asyncHandler(async (req: Request, res: Response) => {
  const material = await materialsService.createMaterial(req.body);
  return created(res, material);
});

export const updateMaterial = asyncHandler(async (req: Request, res: Response) => {
  const material = await materialsService.updateMaterial(req.params.id, req.body);
  return ok(res, material);
});

export const deleteMaterial = asyncHandler(async (req: Request, res: Response) => {
  await materialsService.deleteMaterial(req.params.id);
  return noContent(res);
});

export const reorderMaterials = asyncHandler(async (req: Request, res: Response) => {
  await materialsService.reorderMaterials(req.body.items);
  return ok(res, { message: "Order updated" });
});
