import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, created, noContent } from "@/utils/response";
import { resolveImages } from "@/utils/resolveImage";
import * as servicesService from "./services.service";

export const listServices = asyncHandler(async (req: Request, res: Response) => {
  const includeInactive = Boolean(req.query.all) && Boolean(req.user);
  const services = await servicesService.listServices(includeInactive);
  const resolvedImages = await resolveImages(services.map((s) => [s.coverImage, s.imageQuery]));
  const withImages = services.map((s, i) => ({ ...s, resolvedCoverImage: resolvedImages[i] }));
  return ok(res, withImages);
});

export const getServiceBySlug = asyncHandler(async (req: Request, res: Response) => {
  const service = await servicesService.getServiceBySlug(req.params.slug);
  const [resolvedCoverImage] = await resolveImages([[service.coverImage, service.imageQuery]]);
  return ok(res, { ...service, resolvedCoverImage });
});

export const getServiceById = asyncHandler(async (req: Request, res: Response) => {
  const service = await servicesService.getServiceById(req.params.id);
  return ok(res, service);
});

export const createService = asyncHandler(async (req: Request, res: Response) => {
  const service = await servicesService.createService(req.body);
  return created(res, service);
});

export const updateService = asyncHandler(async (req: Request, res: Response) => {
  const service = await servicesService.updateService(req.params.id, req.body);
  return ok(res, service);
});

export const deleteService = asyncHandler(async (req: Request, res: Response) => {
  await servicesService.deleteService(req.params.id);
  return noContent(res);
});

export const reorderServices = asyncHandler(async (req: Request, res: Response) => {
  await servicesService.reorderServices(req.body.items);
  return ok(res, { message: "Order updated" });
});
