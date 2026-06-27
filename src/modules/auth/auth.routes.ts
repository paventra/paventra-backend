import { Router } from "express";
import * as controller from "./auth.controller";
import { validate } from "@/middleware/validate";
import { requireAuth, requireRole } from "@/middleware/auth";
import { authLimiter } from "@/middleware/rateLimiters";
import { loginSchema, createUserSchema, updateUserSchema, changePasswordSchema } from "./auth.validators";

const router = Router();

// Public
router.post("/login", authLimiter, validate(loginSchema), controller.login);
router.post("/refresh", controller.refresh);

// Authenticated (any role)
router.post("/logout", requireAuth, controller.logout);
router.get("/me", requireAuth, controller.me);
router.patch("/change-password", requireAuth, validate(changePasswordSchema), controller.changePassword);

// User management — SUPER_ADMIN only
router.get("/users", requireAuth, requireRole("SUPER_ADMIN"), controller.listUsers);
router.post(
  "/users",
  requireAuth,
  requireRole("SUPER_ADMIN"),
  validate(createUserSchema),
  controller.createUser
);
router.patch(
  "/users/:id",
  requireAuth,
  requireRole("SUPER_ADMIN"),
  validate(updateUserSchema),
  controller.updateUser
);
router.delete("/users/:id", requireAuth, requireRole("SUPER_ADMIN"), controller.deleteUser);

export default router;
