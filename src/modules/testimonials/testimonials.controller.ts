import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, created, noContent } from "@/utils/response";
import * as testimonialsService from "./testimonials.service";

export const listTestimonials = asyncHandler(async (req: Request, res: Response) => {
  const includeInactive = Boolean(req.query.all) && Boolean(req.user);
  const testimonials = await testimonialsService.listTestimonials(includeInactive);
  return ok(res, testimonials);
});

export const createTestimonial = asyncHandler(async (req: Request, res: Response) => {
  const testimonial = await testimonialsService.createTestimonial(req.body);
  return created(res, testimonial);
});

export const updateTestimonial = asyncHandler(async (req: Request, res: Response) => {
  const testimonial = await testimonialsService.updateTestimonial(req.params.id, req.body);
  return ok(res, testimonial);
});

export const deleteTestimonial = asyncHandler(async (req: Request, res: Response) => {
  await testimonialsService.deleteTestimonial(req.params.id);
  return noContent(res);
});

export const reorderTestimonials = asyncHandler(async (req: Request, res: Response) => {
  await testimonialsService.reorderTestimonials(req.body.items);
  return ok(res, { message: "Order updated" });
});
