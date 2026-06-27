import { z } from "zod";

export const updateAboutSchema = z.object({
  eyebrow: z.string().min(1).optional(),
  headline: z.string().min(1).optional(),
  companyDescription: z.string().min(1).optional(),
  philosophy: z.string().min(1).optional(),
  vision: z.string().min(1).optional(),
  mission: z.string().min(1).optional(),
  founderName: z.string().nullable().optional(),
  founderImage: z.string().url().nullable().optional(),
  heroImageQuery: z.string().nullable().optional(),
  experienceYears: z.number().int().nonnegative().nullable().optional(),
});

export const teamMemberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  designation: z.string().min(1, "Designation is required"),
  bio: z.string().nullable().optional(),
  image: z.string().url().nullable().optional(),
  linkedin: z.string().url().nullable().optional(),
  instagram: z.string().url().nullable().optional(),
  displayOrder: z.number().int().default(0),
  active: z.boolean().default(true),
});

export const updateTeamMemberSchema = teamMemberSchema.partial();

export const timelineEntrySchema = z.object({
  year: z.string().min(1, "Year is required"),
  text: z.string().min(1, "Description is required"),
  displayOrder: z.number().int().default(0),
});

export const updateTimelineEntrySchema = timelineEntrySchema.partial();

export const reorderSchema = z.object({
  items: z.array(z.object({ id: z.string(), displayOrder: z.number().int() })),
});

export type UpdateAboutInput = z.infer<typeof updateAboutSchema>;
export type TeamMemberInput = z.infer<typeof teamMemberSchema>;
export type TimelineEntryInput = z.infer<typeof timelineEntrySchema>;
