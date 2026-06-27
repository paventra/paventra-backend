import { Router } from "express";
import * as controller from "./leads.controller";
import { requireAuth, requireRole } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { updateLeadStatusSchema } from "@/modules/contact/contact.validators";

const router = Router();
const allRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

router.use(requireAuth, allRoles);

router.get("/", controller.listLeads);
router.get("/stats", controller.getLeadStats);
router.get("/export/csv", controller.exportLeadsCsv);
router.get("/:id", controller.getLeadById);
router.patch("/:id/status", validate(updateLeadStatusSchema), controller.updateLeadStatus);
router.delete("/:id", requireRole("SUPER_ADMIN", "ADMIN"), controller.deleteLead);

export default router;
