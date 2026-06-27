import { Router } from "express";
import authRoutes from "@/modules/auth/auth.routes";
import heroRoutes from "@/modules/hero/hero.routes";
import aboutRoutes from "@/modules/about/about.routes";
import servicesRoutes from "@/modules/services/services.routes";
import materialsRoutes from "@/modules/materials/materials.routes";
import projectsRoutes from "@/modules/projects/projects.routes";
import testimonialsRoutes from "@/modules/testimonials/testimonials.routes";
import journalRoutes from "@/modules/journal/journal.routes";
import contactRoutes from "@/modules/contact/contact.routes";
import leadsRoutes from "@/modules/leads/leads.routes";
import mediaRoutes from "@/modules/media/media.routes";
import dashboardRoutes from "@/modules/dashboard/dashboard.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/hero", heroRoutes);
router.use("/about", aboutRoutes);
router.use("/services", servicesRoutes);
router.use("/materials", materialsRoutes);
router.use("/projects", projectsRoutes);
router.use("/testimonials", testimonialsRoutes);
router.use("/journal", journalRoutes);
router.use("/contact", contactRoutes);
router.use("/leads", leadsRoutes);
router.use("/media", mediaRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
