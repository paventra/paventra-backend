import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, created, noContent, paginatedMeta } from "@/utils/response";
import { resolveImages, resolveImageWithAttribution } from "@/utils/resolveImage";
import * as projectsService from "./projects.service";

export const listProjects = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, category, city, search, featured, all } = req.query as unknown as {
    page: number;
    pageSize: number;
    category?: string;
    city?: string;
    search?: string;
    featured?: boolean;
    all?: boolean;
  };

  const result = await projectsService.listProjects({
    page,
    pageSize,
    category,
    city,
    search,
    featured,
    includeInactive: Boolean(all) && Boolean(req.user),
  });

  const resolvedCovers = await resolveImages(
    result.items.map((p) => [p.images[0]?.imageUrl ?? null, p.imageQuery])
  );

  const items = result.items.map((p, i) => ({
    ...p,
    coverImage: resolvedCovers[i],
  }));

  return ok(res, items, paginatedMeta(result.total, result.page, result.pageSize));
});

export const getFeaturedProjects = asyncHandler(async (req: Request, res: Response) => {
  const limit = Number(req.query.limit) || 4;
  const projects = await projectsService.getFeaturedProjects(limit);
  const resolvedCovers = await resolveImages(
    projects.map((p) => [p.images[0]?.imageUrl ?? null, p.imageQuery])
  );
  return ok(res, projects.map((p, i) => ({ ...p, coverImage: resolvedCovers[i] })));
});

export const getProjectBySlug = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectsService.getProjectBySlug(req.params.slug);
  const related = await projectsService.getRelatedProjects(req.params.slug, 3);

  // Resolve full gallery: uploaded images first, then Pexels fallback to
  // fill out the remaining "slots" the live site's gallery grid expects.
  // When the gallery is entirely a Pexels fallback (no uploads at all),
  // surface the photographer attribution Pexels' API terms require —
  // see resolveImage.ts's ResolvedImage type and PexelsImage.tsx on the
  // frontend for how this should be displayed.
  let galleryImages = project.images.map((img) => img.imageUrl);
  let galleryAttribution: { photographer: string; photographerUrl: string } | null = null;
  if (galleryImages.length === 0 && project.imageQuery) {
    const fallback = await resolveImageWithAttribution(null, project.imageQuery);
    if (fallback) {
      galleryImages = [fallback.url];
      galleryAttribution = fallback.attribution;
    }
  }

  const relatedCovers = await resolveImages(
    related.map((p) => [p.images[0]?.imageUrl ?? null, p.imageQuery])
  );

  return ok(res, {
    ...project,
    galleryImages,
    galleryAttribution,
    related: related.map((p, i) => ({ ...p, coverImage: relatedCovers[i] })),
  });
});

export const getProjectById = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectsService.getProjectById(req.params.id);
  return ok(res, project);
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectsService.createProject(req.body);
  return created(res, project);
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectsService.updateProject(req.params.id, req.body);
  return ok(res, project);
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  await projectsService.deleteProject(req.params.id);
  return noContent(res);
});

// ── Images ──────────────────────────────────────────────────────────────

export const addProjectImage = asyncHandler(async (req: Request, res: Response) => {
  const image = await projectsService.addProjectImage(req.params.id, req.body);
  return created(res, image);
});

export const deleteProjectImage = asyncHandler(async (req: Request, res: Response) => {
  await projectsService.deleteProjectImage(req.params.id, req.params.imageId);
  return noContent(res);
});

export const reorderProjectImages = asyncHandler(async (req: Request, res: Response) => {
  await projectsService.reorderProjectImages(req.params.id, req.body.items);
  return ok(res, { message: "Image order updated" });
});
