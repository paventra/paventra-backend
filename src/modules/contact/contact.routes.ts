import { Router } from "express";
import * as controller from "./contact.controller";
import { requireAuth, requireRole } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { contactLimiter } from "@/middleware/rateLimiters";
import { updateContactInfoSchema, submitLeadSchema } from "./contact.validators";

const router = Router();
const editorRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

// Public
router.get("/", controller.getContactInfo);
router.post("/submit", contactLimiter, validate(submitLeadSchema), controller.submitLead);

// Admin
router.put("/", requireAuth, editorRoles, validate(updateContactInfoSchema), controller.updateContactInfo);

export default router;
