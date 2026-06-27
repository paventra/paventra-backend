import { Router } from "express";
import * as controller from "./hero.controller";
import { requireAuth, requireRole } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { updateHeroSchema } from "./hero.validators";

const router = Router();

// Public — used by the frontend homepage
router.get("/", controller.getHero);

// Admin
router.get("/raw", requireAuth, controller.getHeroRaw);
router.put(
  "/",
  requireAuth,
  requireRole("SUPER_ADMIN", "ADMIN", "EDITOR"),
  validate(updateHeroSchema),
  controller.updateHero
);

export default router;
