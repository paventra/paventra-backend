import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok } from "@/utils/response";
import { resolveVideoWithAttribution } from "@/utils/resolveImage";
import * as heroService from "./hero.service";

export const getHero = asyncHandler(async (_req: Request, res: Response) => {
  const hero = await heroService.getHero();
  const resolved = await resolveVideoWithAttribution(hero.backgroundVideo, hero.videoQuery);
  return ok(res, {
    ...hero,
    resolvedBackgroundVideo: resolved?.url ?? null,
    videoAttribution: resolved?.attribution ?? null,
  });
});

// Admin-facing: returns raw stored fields, no resolution — the admin form
// needs to edit `backgroundVideo` and `videoQuery` independently.
export const getHeroRaw = asyncHandler(async (_req: Request, res: Response) => {
  const hero = await heroService.getHero();
  return ok(res, hero);
});

export const updateHero = asyncHandler(async (req: Request, res: Response) => {
  const hero = await heroService.updateHero(req.body);
  return ok(res, hero);
});
