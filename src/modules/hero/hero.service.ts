import { prisma } from "@/config/prisma";
import { UpdateHeroInput } from "./hero.validators";

/**
 * Hero is a singleton row. getOrCreate avoids needing a separate seed step
 * just to make GET /api/hero work on a fresh database — first read creates
 * sane defaults that match the live site's current copy.
 */
async function getOrCreate() {
  const existing = await prisma.heroSection.findFirst();
  if (existing) return existing;
  return prisma.heroSection.create({ data: {} });
}

export async function getHero() {
  return getOrCreate();
}

export async function updateHero(input: UpdateHeroInput) {
  const hero = await getOrCreate();
  return prisma.heroSection.update({ where: { id: hero.id }, data: input });
}
