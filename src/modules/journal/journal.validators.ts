import { z } from "zod";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const journalPostSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens only"),
  category: z.string().nullable().optional(),
  excerpt: z.string().min(1, "Excerpt is required"),
  content: z.string().min(1, "Content is required"),
  featuredImage: z.string().url().nullable().optional(),
  imageQuery: z.string().nullable().optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  published: z.boolean().default(false),
  publishedAt: z.coerce.date().nullable().optional(),
});

export const updateJournalPostSchema = journalPostSchema.partial();

export const listJournalQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(12),
  category: z.string().optional(),
  search: z.string().optional(),
  all: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});

export type JournalPostInput = z.infer<typeof journalPostSchema>;
