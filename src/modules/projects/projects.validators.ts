import { z } from "zod";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const projectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens only"),
  location: z.string().min(1, "Location is required"),
  year: z.string().min(1, "Year is required"),
  category: z.enum([
    "Residential",
    "Commercial",
    "Hospitality",
    "Institutional",
    "Interior Design",
    "Urban Planning",
  ]),
  area: z.string().nullable().optional(),
  client: z.string().nullable().optional(),
  status: z.enum(["COMPLETED", "ONGOING", "CONCEPT"]).default("COMPLETED"),
  blurb: z.string().min(1, "Blurb is required"),
  description: z.string().nullable().optional(),
  challenge: z.string().nullable().optional(),
  solution: z.string().nullable().optional(),
  designBrief: z.string().nullable().optional(),
  siteContext: z.string().nullable().optional(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  size: z.enum(["large", "small"]).default("small"),
  imageQuery: z.string().nullable().optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
});

export const updateProjectSchema = projectSchema.partial();

export const projectImageSchema = z.object({
  imageUrl: z.string().url("A valid image URL is required"),
  altText: z.string().nullable().optional(),
  displayOrder: z.number().int().default(0),
});

export const reorderImagesSchema = z.object({
  items: z.array(z.object({ id: z.string(), displayOrder: z.number().int() })),
});

export const listProjectsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(12),
  category: z.string().optional(),
  city: z.string().optional(),
  search: z.string().optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  all: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type ProjectImageInput = z.infer<typeof projectImageSchema>;
