import { z } from "zod";

export const materialSchema = z.object({
  name: z.string().min(1, "Name is required"),
  detail: z.string().min(1, "Detail text is required"),
  image: z.string().url().nullable().optional(),
  imageQuery: z.string().nullable().optional(),
  displayOrder: z.number().int().default(0),
  active: z.boolean().default(true),
});

export const updateMaterialSchema = materialSchema.partial();

export type MaterialInput = z.infer<typeof materialSchema>;
