import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/AppError";
import { ProjectInput, ProjectImageInput } from "./projects.validators";

export type ListProjectsParams = {
  page: number;
  pageSize: number;
  category?: string;
  city?: string;
  search?: string;
  featured?: boolean;
  includeInactive: boolean;
};

export async function listProjects(params: ListProjectsParams) {
  const { page, pageSize, category, city, search, featured, includeInactive } = params;

  const where: Prisma.ProjectWhereInput = {
    ...(includeInactive ? {} : { active: true }),
    ...(category ? { category } : {}),
    ...(city ? { location: { equals: city, mode: "insensitive" } } : {}),
    ...(featured !== undefined ? { featured } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { blurb: { contains: search, mode: "insensitive" } },
            { location: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { images: { orderBy: { displayOrder: "asc" }, take: 1 } }, // cover image only for list views
    }),
    prisma.project.count({ where }),
  ]);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getFeaturedProjects(limit = 4) {
  return prisma.project.findMany({
    where: { active: true, featured: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { images: { orderBy: { displayOrder: "asc" }, take: 1 } },
  });
}

export async function getProjectBySlug(slug: string) {
  const project = await prisma.project.findUnique({
    where: { slug },
    include: { images: { orderBy: { displayOrder: "asc" } } },
  });
  if (!project) throw AppError.notFound("Project not found");
  return project;
}

export async function getProjectById(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: { images: { orderBy: { displayOrder: "asc" } } },
  });
  if (!project) throw AppError.notFound("Project not found");
  return project;
}

export async function getRelatedProjects(currentSlug: string, limit = 3) {
  return prisma.project.findMany({
    where: { active: true, slug: { not: currentSlug } },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { images: { orderBy: { displayOrder: "asc" }, take: 1 } },
  });
}

export async function createProject(input: ProjectInput) {
  const existing = await prisma.project.findUnique({ where: { slug: input.slug } });
  if (existing) throw AppError.conflict("A project with this slug already exists");
  return prisma.project.create({ data: input, include: { images: true } });
}

export async function updateProject(id: string, input: Partial<ProjectInput>) {
  await getProjectById(id);
  if (input.slug) {
    const existing = await prisma.project.findUnique({ where: { slug: input.slug } });
    if (existing && existing.id !== id) throw AppError.conflict("A project with this slug already exists");
  }
  return prisma.project.update({ where: { id }, data: input, include: { images: true } });
}

export async function deleteProject(id: string) {
  await getProjectById(id);
  await prisma.project.delete({ where: { id } }); // cascades to project_images via the schema's onDelete: Cascade
}

// ── Project Images ──────────────────────────────────────────────────────

export async function addProjectImage(projectId: string, input: ProjectImageInput) {
  await getProjectById(projectId);
  return prisma.projectImage.create({ data: { ...input, projectId } });
}

export async function deleteProjectImage(projectId: string, imageId: string) {
  const image = await prisma.projectImage.findFirst({ where: { id: imageId, projectId } });
  if (!image) throw AppError.notFound("Image not found on this project");
  await prisma.projectImage.delete({ where: { id: imageId } });
}

export async function reorderProjectImages(
  projectId: string,
  items: { id: string; displayOrder: number }[]
) {
  await getProjectById(projectId);
  await prisma.$transaction(
    items.map((item) =>
      prisma.projectImage.update({
        where: { id: item.id },
        data: { displayOrder: item.displayOrder },
      })
    )
  );
}
