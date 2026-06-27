import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/AppError";
import { TestimonialInput } from "./testimonials.validators";

export async function listTestimonials(includeInactive: boolean) {
  return prisma.testimonial.findMany({
    where: includeInactive ? {} : { active: true },
    orderBy: { displayOrder: "asc" },
  });
}

export async function getTestimonialById(id: string) {
  const testimonial = await prisma.testimonial.findUnique({ where: { id } });
  if (!testimonial) throw AppError.notFound("Testimonial not found");
  return testimonial;
}

export async function createTestimonial(input: TestimonialInput) {
  return prisma.testimonial.create({ data: input });
}

export async function updateTestimonial(id: string, input: Partial<TestimonialInput>) {
  await getTestimonialById(id);
  return prisma.testimonial.update({ where: { id }, data: input });
}

export async function deleteTestimonial(id: string) {
  await getTestimonialById(id);
  await prisma.testimonial.delete({ where: { id } });
}

export async function reorderTestimonials(items: { id: string; displayOrder: number }[]) {
  await prisma.$transaction(
    items.map((item) =>
      prisma.testimonial.update({ where: { id: item.id }, data: { displayOrder: item.displayOrder } })
    )
  );
}
