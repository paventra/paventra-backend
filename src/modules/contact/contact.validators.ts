import { z } from "zod";

export const updateContactInfoSchema = z.object({
  officeAddress: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  country: z.string().min(1).optional(),
  phone: z.string().nullable().optional(),
  email: z.string().email().nullable().optional(),
  mapEmbed: z.string().nullable().optional(),
  instagram: z.string().url().nullable().optional(),
  linkedin: z.string().url().nullable().optional(),
  whatsapp: z.string().nullable().optional(),
});

export const submitLeadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().nullable().optional(),
  message: z.string().min(1, "Tell us about your project"),
  projectType: z.string().nullable().optional(),
  // Honeypot field: real users never fill this in; bots that auto-fill
  // every input will. If present and non-empty, the request is silently
  // accepted but discarded, rather than rejected (which would teach a
  // bot to look for and clear the field).
  website: z.string().optional(),
});

export const updateLeadStatusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"]),
});

export const listLeadsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"]).optional(),
  search: z.string().optional(),
});

export type UpdateContactInfoInput = z.infer<typeof updateContactInfoSchema>;
export type SubmitLeadInput = z.infer<typeof submitLeadSchema>;
