import { Router } from "express";
import * as controller from "./media.controller";
import { requireAuth, requireRole } from "@/middleware/auth";
import { upload, requireCloudinaryConfigured } from "@/middleware/upload";

const router = Router();
const editorRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

router.use(requireAuth, editorRoles);

router.get("/", controller.listMedia);
router.post("/upload", requireCloudinaryConfigured, upload.single("file"), controller.uploadMedia);
router.post(
  "/upload-multiple",
  requireCloudinaryConfigured,
  upload.array("files", 20),
  controller.uploadMultipleMedia
);
router.delete("/:id", controller.deleteMedia);

export default router;
