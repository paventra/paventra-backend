import { z } from "zod";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const serviceSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens only"),
  shortDescription: z.string().min(1, "Short description is required"),
  fullDescription: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  coverImage: z.string().url().nullable().optional(),
  imageQuery: z.string().nullable().optional(),
  displayOrder: z.number().int().default(0),
  active: z.boolean().default(true),
});

export const updateServiceSchema = serviceSchema.partial();

export type ServiceInput = z.infer<typeof serviceSchema>;
