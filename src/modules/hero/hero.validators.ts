import { z } from "zod";

export const updateHeroSchema = z.object({
  eyebrow: z.string().min(1).optional(),
  titleLine1: z.string().min(1).optional(),
  titleLine2: z.string().min(1).optional(),
  backgroundVideo: z.string().url().nullable().optional(),
  videoQuery: z.string().nullable().optional(),
  buttonText: z.string().nullable().optional(),
  buttonLink: z.string().nullable().optional(),
  active: z.boolean().optional(),
});

export type UpdateHeroInput = z.infer<typeof updateHeroSchema>;
