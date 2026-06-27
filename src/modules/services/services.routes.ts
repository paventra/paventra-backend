import { Router } from "express";
import * as controller from "./services.controller";
import { requireAuth, requireRole, optionalAuth } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { serviceSchema, updateServiceSchema } from "./services.validators";
import { reorderSchema } from "@/modules/about/about.validators"; // shared shape: [{ id, displayOrder }]

const router = Router();
const editorRoles = requireRole("SUPER_ADMIN", "ADMIN", "EDITOR");

router.get("/", optionalAuth, controller.listServices);
router.get("/slug/:slug", controller.getServiceBySlug);
router.get("/:id", requireAuth, controller.getServiceById);
router.post("/", requireAuth, editorRoles, validate(serviceSchema), controller.createService);
router.patch("/:id", requireAuth, editorRoles, validate(updateServiceSchema), controller.updateService);
router.delete("/:id", requireAuth, editorRoles, controller.deleteService);
router.post("/reorder", requireAuth, editorRoles, validate(reorderSchema), controller.reorderServices);

export default router;
