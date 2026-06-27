import { Router } from "express";
import * as controller from "./testimonials.controller";
import { requireAuth, requireRole, optionalAuth } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { testimonialSchema, updateTestimonialSchema } from "./testimonials.validators";
import { reorderSchema } from "@/modules/about/about.validators";

const router = Router();
const editorRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

router.get("/", optionalAuth, controller.listTestimonials);
router.post("/", requireAuth, editorRoles, validate(testimonialSchema), controller.createTestimonial);
router.patch(
  "/:id",
  requireAuth,
  editorRoles,
  validate(updateTestimonialSchema),
  controller.updateTestimonial
);
router.delete("/:id", requireAuth, editorRoles, controller.deleteTestimonial);
router.post("/reorder", requireAuth, editorRoles, validate(reorderSchema), controller.reorderTestimonials);

export default router;
