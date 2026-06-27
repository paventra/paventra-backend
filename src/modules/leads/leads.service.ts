import { Prisma, LeadStatus } from "@prisma/client";
import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/AppError";
import { SubmitLeadInput } from "@/modules/contact/contact.validators";

export type ListLeadsParams = {
  page: number;
  pageSize: number;
  status?: LeadStatus;
  search?: string;
};

/**
 * Public endpoint — anyone can call this from the contact form. Honeypot
 * check happens here: if the hidden `website` field is filled, we accept
 * the request (200, same response shape) but never write a row, so an
 * automated submitter can't tell its submission was discarded.
 */
export async function submitLead(input: SubmitLeadInput) {
  if (input.website && input.website.trim() !== "") {
    return null;
  }
  return prisma.contactLead.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
      message: input.message,
      projectType: input.projectType ?? null,
    },
  });
}

export async function listLeads(params: ListLeadsParams) {
  const { page, pageSize, status, search } = params;

  const where: Prisma.ContactLeadWhereInput = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { message: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.contactLead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.contactLead.count({ where }),
  ]);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getLeadById(id: string) {
  const lead = await prisma.contactLead.findUnique({ where: { id } });
  if (!lead) throw AppError.notFound("Lead not found");
  return lead;
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  await getLeadById(id);
  return prisma.contactLead.update({ where: { id }, data: { status } });
}

export async function deleteLead(id: string) {
  await getLeadById(id);
  await prisma.contactLead.delete({ where: { id } });
}

export async function getAllLeadsForExport() {
  return prisma.contactLead.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getLeadStats() {
  const [total, newCount, last7Days] = await Promise.all([
    prisma.contactLead.count(),
    prisma.contactLead.count({ where: { status: "NEW" } }),
    prisma.contactLead.count({
      where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
    }),
  ]);
  return { total, newCount, last7Days };
}
