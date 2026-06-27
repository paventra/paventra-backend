import { Router } from "express";
import * as controller from "./materials.controller";
import { requireAuth, requireRole, optionalAuth } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { materialSchema, updateMaterialSchema } from "./materials.validators";
import { reorderSchema } from "@/modules/about/about.validators";

const router = Router();
const editorRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

router.get("/", optionalAuth, controller.listMaterials);
router.post("/", requireAuth, editorRoles, validate(materialSchema), controller.createMaterial);
router.patch("/:id", requireAuth, editorRoles, validate(updateMaterialSchema), controller.updateMaterial);
router.delete("/:id", requireAuth, editorRoles, controller.deleteMaterial);
router.post("/reorder", requireAuth, editorRoles, validate(reorderSchema), controller.reorderMaterials);

export default router;
