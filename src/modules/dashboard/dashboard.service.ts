import { prisma } from "@/config/prisma";

export async function getDashboardStats() {
  const [
    totalProjects,
    activeProjects,
    totalServices,
    totalBlogs,
    publishedBlogs,
    totalLeads,
    newLeads,
    totalTestimonials,
    totalTeamMembers,
    recentLeads,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { active: true } }),
    prisma.service.count({ where: { active: true } }),
    prisma.journalPost.count(),
    prisma.journalPost.count({ where: { published: true } }),
    prisma.contactLead.count(),
    prisma.contactLead.count({ where: { status: "NEW" } }),
    prisma.testimonial.count({ where: { active: true } }),
    prisma.teamMember.count({ where: { active: true } }),
    prisma.contactLead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  return {
    totalProjects,
    activeProjects,
    totalServices,
    totalBlogs,
    publishedBlogs,
    totalLeads,
    newLeads,
    totalTestimonials,
    totalTeamMembers,
    recentInquiries: recentLeads,
  };
}
