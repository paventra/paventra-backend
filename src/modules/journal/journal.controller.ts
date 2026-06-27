import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, created, noContent, paginatedMeta } from "@/utils/response";
import { resolveImages, resolveImage } from "@/utils/resolveImage";
import * as journalService from "./journal.service";

export const listPosts = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize, category, search, all } = req.query as unknown as {
    page: number;
    pageSize: number;
    category?: string;
    search?: string;
    all?: boolean;
  };

  const result = await journalService.listPosts({
    page,
    pageSize,
    category,
    search,
    includeUnpublished: Boolean(all) && Boolean(req.user),
  });

  const resolvedImages = await resolveImages(result.items.map((p) => [p.featuredImage, p.imageQuery]));
  const items = result.items.map((p, i) => ({ ...p, resolvedFeaturedImage: resolvedImages[i] }));

  return ok(res, items, paginatedMeta(result.total, result.page, result.pageSize));
});

export const getPostBySlug = asyncHandler(async (req: Request, res: Response) => {
  const post = await journalService.getPostBySlug(req.params.slug);
  const resolvedFeaturedImage = await resolveImage(post.featuredImage, post.imageQuery);
  return ok(res, { ...post, resolvedFeaturedImage });
});

export const getPostById = asyncHandler(async (req: Request, res: Response) => {
  const post = await journalService.getPostById(req.params.id);
  return ok(res, post);
});

export const createPost = asyncHandler(async (req: Request, res: Response) => {
  const post = await journalService.createPost(req.body);
  return created(res, post);
});

export const updatePost = asyncHandler(async (req: Request, res: Response) => {
  const post = await journalService.updatePost(req.params.id, req.body);
  return ok(res, post);
});

export const deletePost = asyncHandler(async (req: Request, res: Response) => {
  await journalService.deletePost(req.params.id);
  return noContent(res);
});
