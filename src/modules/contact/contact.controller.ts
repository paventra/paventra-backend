import { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, created } from "@/utils/response";
import * as contactService from "@/modules/contact/contact.service";
import * as leadsService from "@/modules/leads/leads.service";

export const getContactInfo = asyncHandler(async (_req: Request, res: Response) => {
  const info = await contactService.getContactInfo();
  return ok(res, info);
});

export const updateContactInfo = asyncHandler(async (req: Request, res: Response) => {
  const info = await contactService.updateContactInfo(req.body);
  return ok(res, info);
});

// Public — the live Contact page form posts here.
export const submitLead = asyncHandler(async (req: Request, res: Response) => {
  const lead = await leadsService.submitLead(req.body);
  // Always respond success even when the honeypot silently discarded the
  // submission (lead === null) — a bot getting a different response on
  // "success" vs "discarded" is exactly the signal that lets it learn to
  // route around the honeypot.
  return created(res, {
    message: "Thank you — your inquiry has been received. We'll be in touch within two working days.",
    id: lead?.id,
  });
});
