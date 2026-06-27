import { Request, Response } from "express";
import { Router } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ok } from "@/utils/response";
import { requireAuth, requireRole } from "@/middleware/auth";
import * as dashboardService from "./dashboard.service";

const getStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await dashboardService.getDashboardStats();
  return ok(res, stats);
});

const router = Router();
router.get("/stats", requireAuth, requireRole("SUPER_ADMIN", "ADMIN", "EDITOR"), getStats);

export default router;
