import { Request } from "express";

export function getPagination(req: Request, defaults = { page: 1, pageSize: 12 }) {
  const page = Math.max(1, Number(req.query.page) || defaults.page);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || defaults.pageSize));
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip, take: pageSize };
}

export function getSort(
  req: Request,
  allowedFields: string[],
  fallback: { field: string; order: "asc" | "desc" }
) {
  const field = typeof req.query.sortBy === "string" ? req.query.sortBy : fallback.field;
  const order = req.query.sortOrder === "asc" ? "asc" : req.query.sortOrder === "desc" ? "desc" : fallback.order;
  const safeField = allowedFields.includes(field) ? field : fallback.field;
  return { [safeField]: order } as Record<string, "asc" | "desc">;
}
