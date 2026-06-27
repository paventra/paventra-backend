import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, created, noContent } from "@/utils/response";
import { resolveImageWithAttribution } from "@/utils/resolveImage";
import * as aboutService from "./about.service";

// ── Page (singleton) ────────────────────────────────────────────────────

export const getAboutPage = asyncHandler(async (_req: Request, res: Response) => {
  const page = await aboutService.getAboutPage();
  const resolved = await resolveImageWithAttribution(page.founderImage, page.heroImageQuery);
  return ok(res, {
    ...page,
    resolvedFounderImage: resolved?.url ?? null,
    founderImageAttribution: resolved?.attribution ?? null,
  });
});

export const updateAboutPage = asyncHandler(async (req: Request, res: Response) => {
  const page = await aboutService.updateAboutPage(req.body);
  return ok(res, page);
});

// ── Team ────────────────────────────────────────────────────────────────

export const listTeamMembers = asyncHandler(async (req: Request, res: Response) => {
  const includeInactive = Boolean(req.query.all) && Boolean(req.user);
  const members = await aboutService.listTeamMembers(includeInactive);
  return ok(res, members);
});

export const createTeamMember = asyncHandler(async (req: Request, res: Response) => {
  const member = await aboutService.createTeamMember(req.body);
  return created(res, member);
});

export const updateTeamMember = asyncHandler(async (req: Request, res: Response) => {
  const member = await aboutService.updateTeamMember(req.params.id, req.body);
  return ok(res, member);
});

export const deleteTeamMember = asyncHandler(async (req: Request, res: Response) => {
  await aboutService.deleteTeamMember(req.params.id);
  return noContent(res);
});

export const reorderTeamMembers = asyncHandler(async (req: Request, res: Response) => {
  await aboutService.reorderTeamMembers(req.body.items);
  return ok(res, { message: "Order updated" });
});

// ── Timeline ──────────────────────────────────────────────────────────

export const listTimeline = asyncHandler(async (_req: Request, res: Response) => {
  const entries = await aboutService.listTimeline();
  return ok(res, entries);
});

export const createTimelineEntry = asyncHandler(async (req: Request, res: Response) => {
  const entry = await aboutService.createTimelineEntry(req.body);
  return created(res, entry);
});

export const updateTimelineEntry = asyncHandler(async (req: Request, res: Response) => {
  const entry = await aboutService.updateTimelineEntry(req.params.id, req.body);
  return ok(res, entry);
});

export const deleteTimelineEntry = asyncHandler(async (req: Request, res: Response) => {
  await aboutService.deleteTimelineEntry(req.params.id);
  return noContent(res);
});
