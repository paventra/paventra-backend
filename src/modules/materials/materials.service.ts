import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/AppError";
import { MaterialInput } from "./materials.validators";

export async function listMaterials(includeInactive: boolean) {
  return prisma.material.findMany({
    where: includeInactive ? {} : { active: true },
    orderBy: { displayOrder: "asc" },
  });
}

export async function getMaterialById(id: string) {
  const material = await prisma.material.findUnique({ where: { id } });
  if (!material) throw AppError.notFound("Material not found");
  return material;
}

export async function createMaterial(input: MaterialInput) {
  const existing = await prisma.material.findUnique({ where: { name: input.name } });
  if (existing) throw AppError.conflict("A material with this name already exists");
  return prisma.material.create({ data: input });
}

export async function updateMaterial(id: string, input: Partial<MaterialInput>) {
  await getMaterialById(id);
  return prisma.material.update({ where: { id }, data: input });
}

export async function deleteMaterial(id: string) {
  await getMaterialById(id);
  await prisma.material.delete({ where: { id } });
}

export async function reorderMaterials(items: { id: string; displayOrder: number }[]) {
  await prisma.$transaction(
    items.map((item) => prisma.material.update({ where: { id: item.id }, data: { displayOrder: item.displayOrder } }))
  );
}
