import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/AppError";
import { ServiceInput } from "./services.validators";

export async function listServices(includeInactive: boolean) {
  return prisma.service.findMany({
    where: includeInactive ? {} : { active: true },
    orderBy: { displayOrder: "asc" },
  });
}

export async function getServiceBySlug(slug: string) {
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service) throw AppError.notFound("Service not found");
  return service;
}

export async function getServiceById(id: string) {
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) throw AppError.notFound("Service not found");
  return service;
}

export async function createService(input: ServiceInput) {
  const existing = await prisma.service.findUnique({ where: { slug: input.slug } });
  if (existing) throw AppError.conflict("A service with this slug already exists");
  return prisma.service.create({ data: input });
}

export async function updateService(id: string, input: Partial<ServiceInput>) {
  await getServiceById(id);
  if (input.slug) {
    const existing = await prisma.service.findUnique({ where: { slug: input.slug } });
    if (existing && existing.id !== id) throw AppError.conflict("A service with this slug already exists");
  }
  return prisma.service.update({ where: { id }, data: input });
}

export async function deleteService(id: string) {
  await getServiceById(id);
  await prisma.service.delete({ where: { id } });
}

export async function reorderServices(items: { id: string; displayOrder: number }[]) {
  await prisma.$transaction(
    items.map((item) => prisma.service.update({ where: { id: item.id }, data: { displayOrder: item.displayOrder } }))
  );
}
