import { prisma } from "@/config/prisma";
import { UpdateContactInfoInput } from "./contact.validators";

async function getOrCreate() {
  const existing = await prisma.contactInfo.findFirst();
  if (existing) return existing;
  return prisma.contactInfo.create({
    data: { officeAddress: "Ahmedabad, Gujarat, India" },
  });
}

export async function getContactInfo() {
  return getOrCreate();
}

export async function updateContactInfo(input: UpdateContactInfoInput) {
  const info = await getOrCreate();
  return prisma.contactInfo.update({ where: { id: info.id }, data: input });
}
