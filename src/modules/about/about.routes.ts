import { Router } from "express";
import * as controller from "./about.controller";
import { requireAuth, requireRole, optionalAuth } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import {
  updateAboutSchema,
  teamMemberSchema,
  updateTeamMemberSchema,
  timelineEntrySchema,
  updateTimelineEntrySchema,
  reorderSchema,
} from "./about.validators";

const router = Router();
const editorRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

// Page
router.get("/", controller.getAboutPage);
router.put("/", requireAuth, editorRoles, validate(updateAboutSchema), controller.updateAboutPage);

// Team
router.get("/team", optionalAuth, controller.listTeamMembers);
router.post("/team", requireAuth, editorRoles, validate(teamMemberSchema), controller.createTeamMember);
router.patch(
  "/team/:id",
  requireAuth,
  editorRoles,
  validate(updateTeamMemberSchema),
  controller.updateTeamMember
);
router.delete("/team/:id", requireAuth, editorRoles, controller.deleteTeamMember);
router.post(
  "/team/reorder",
  requireAuth,
  editorRoles,
  validate(reorderSchema),
  controller.reorderTeamMembers
);

// Timeline
router.get("/timeline", controller.listTimeline);
router.post(
  "/timeline",
  requireAuth,
  editorRoles,
  validate(timelineEntrySchema),
  controller.createTimelineEntry
);
router.patch(
  "/timeline/:id",
  requireAuth,
  editorRoles,
  validate(updateTimelineEntrySchema),
  controller.updateTimelineEntry
);
router.delete("/timeline/:id", requireAuth, editorRoles, controller.deleteTimelineEntry);

export default router;
