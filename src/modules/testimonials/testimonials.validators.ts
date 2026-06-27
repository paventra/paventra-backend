import { z } from "zod";

export const testimonialSchema = z.object({
  clientName: z.string().min(1, "Client name is required"),
  company: z.string().nullable().optional(),
  designation: z.string().nullable().optional(),
  projectName: z.string().nullable().optional(),
  image: z.string().url().nullable().optional(),
  rating: z.number().int().min(1).max(5).default(5),
  review: z.string().min(1, "Review text is required"),
  displayOrder: z.number().int().default(0),
  active: z.boolean().default(true),
});

export const updateTestimonialSchema = testimonialSchema.partial();

export type TestimonialInput = z.infer<typeof testimonialSchema>;
