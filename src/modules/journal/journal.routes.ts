import { Router } from "express";
import * as controller from "./journal.controller";
import { requireAuth, requireRole, optionalAuth } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { journalPostSchema, updateJournalPostSchema, listJournalQuerySchema } from "./journal.validators";

const router = Router();
const editorRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

// Public
router.get("/", optionalAuth, validate(listJournalQuerySchema, "query"), controller.listPosts);
router.get("/slug/:slug", controller.getPostBySlug);

// Admin
router.get("/:id", requireAuth, controller.getPostById);
router.post("/", requireAuth, editorRoles, validate(journalPostSchema), controller.createPost);
router.patch("/:id", requireAuth, editorRoles, validate(updateJournalPostSchema), controller.updatePost);
router.delete("/:id", requireAuth, editorRoles, controller.deletePost);

export default router;
