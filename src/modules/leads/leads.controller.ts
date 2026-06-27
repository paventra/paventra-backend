import { Request, Response } from "express";
import { LeadStatus } from "@prisma/client";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok, noContent, paginatedMeta } from "@/utils/response";
import { toCsv } from "@/utils/csv";
import * as leadsService from "./leads.service";

export const listLeads = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20));
  const status = req.query.status as LeadStatus | undefined;
  const search = typeof req.query.search === "string" ? req.query.search : undefined;

  const result = await leadsService.listLeads({ page, pageSize, status, search });
  return ok(res, result.items, paginatedMeta(result.total, result.page, result.pageSize));
});

export const getLeadStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await leadsService.getLeadStats();
  return ok(res, stats);
});

export const getLeadById = asyncHandler(async (req: Request, res: Response) => {
  const lead = await leadsService.getLeadById(req.params.id);
  return ok(res, lead);
});

export const updateLeadStatus = asyncHandler(async (req: Request, res: Response) => {
  const lead = await leadsService.updateLeadStatus(req.params.id, req.body.status);
  return ok(res, lead);
});

export const deleteLead = asyncHandler(async (req: Request, res: Response) => {
  await leadsService.deleteLead(req.params.id);
  return noContent(res);
});

export const exportLeadsCsv = asyncHandler(async (_req: Request, res: Response) => {
  const leads = await leadsService.getAllLeadsForExport();
  const csv = toCsv(leads, [
    { key: "name", header: "Name" },
    { key: "email", header: "Email" },
    { key: "phone", header: "Phone" },
    { key: "projectType", header: "Project Type" },
    { key: "message", header: "Message" },
    { key: "status", header: "Status" },
    { key: "createdAt", header: "Submitted At" },
  ]);

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="paventra-leads-${Date.now()}.csv"`);
  return res.status(200).send(csv);
});
