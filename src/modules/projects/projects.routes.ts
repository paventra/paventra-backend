import { Router } from "express";
import * as controller from "./projects.controller";
import { requireAuth, requireRole, optionalAuth } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import {
  projectSchema,
  updateProjectSchema,
  projectImageSchema,
  reorderImagesSchema,
  listProjectsQuerySchema,
} from "./projects.validators";

const router = Router();
const editorRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

// Public
router.get("/", optionalAuth, validate(listProjectsQuerySchema, "query"), controller.listProjects);
router.get("/featured", controller.getFeaturedProjects);
router.get("/slug/:slug", controller.getProjectBySlug);

// Admin
router.get("/:id", requireAuth, controller.getProjectById);
router.post("/", requireAuth, editorRoles, validate(projectSchema), controller.createProject);
router.patch("/:id", requireAuth, editorRoles, validate(updateProjectSchema), controller.updateProject);
router.delete("/:id", requireAuth, editorRoles, controller.deleteProject);

// Project images (nested resource)
router.post(
  "/:id/images",
  requireAuth,
  editorRoles,
  validate(projectImageSchema),
  controller.addProjectImage
);
router.delete("/:id/images/:imageId", requireAuth, editorRoles, controller.deleteProjectImage);
router.post(
  "/:id/images/reorder",
  requireAuth,
  editorRoles,
  validate(reorderImagesSchema),
  controller.reorderProjectImages
);

export default router;
