import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/AppError";
import { UpdateAboutInput, TeamMemberInput, TimelineEntryInput } from "./about.validators";

async function getOrCreateAboutPage() {
  const existing = await prisma.aboutPage.findFirst();
  if (existing) return existing;
  return prisma.aboutPage.create({
    data: {
      headline: "A practice built on the belief that a building should outlast its own trends.",
      companyDescription:
        "Paventra began as a one-room studio with a single residential commission and a conviction: that architecture done well does not need to announce itself.",
      philosophy:
        "Every commission starts with the site, not a style. The building should feel inevitable once it is built.",
      vision:
        "To be the studio Indian clients trust with the buildings they plan to keep in the family for generations.",
      mission:
        "Deliver architecture of lasting material honesty, resolved in full before the first foundation is poured.",
    },
  });
}

export async function getAboutPage() {
  return getOrCreateAboutPage();
}

export async function updateAboutPage(input: UpdateAboutInput) {
  const page = await getOrCreateAboutPage();
  return prisma.aboutPage.update({ where: { id: page.id }, data: input });
}

// ── Team Members ──────────────────────────────────────────────────────

export async function listTeamMembers(includeInactive = false) {
  return prisma.teamMember.findMany({
    where: includeInactive ? {} : { active: true },
    orderBy: { displayOrder: "asc" },
  });
}

export async function createTeamMember(input: TeamMemberInput) {
  return prisma.teamMember.create({ data: input });
}

export async function updateTeamMember(id: string, input: Partial<TeamMemberInput>) {
  const exists = await prisma.teamMember.findUnique({ where: { id } });
  if (!exists) throw AppError.notFound("Team member not found");
  return prisma.teamMember.update({ where: { id }, data: input });
}

export async function deleteTeamMember(id: string) {
  const exists = await prisma.teamMember.findUnique({ where: { id } });
  if (!exists) throw AppError.notFound("Team member not found");
  await prisma.teamMember.delete({ where: { id } });
}

export async function reorderTeamMembers(items: { id: string; displayOrder: number }[]) {
  await prisma.$transaction(
    items.map((item) =>
      prisma.teamMember.update({ where: { id: item.id }, data: { displayOrder: item.displayOrder } })
    )
  );
}

// ── Timeline ──────────────────────────────────────────────────────────

export async function listTimeline() {
  return prisma.timelineEntry.findMany({ orderBy: { displayOrder: "asc" } });
}

export async function createTimelineEntry(input: TimelineEntryInput) {
  return prisma.timelineEntry.create({ data: input });
}

export async function updateTimelineEntry(id: string, input: Partial<TimelineEntryInput>) {
  const exists = await prisma.timelineEntry.findUnique({ where: { id } });
  if (!exists) throw AppError.notFound("Timeline entry not found");
  return prisma.timelineEntry.update({ where: { id }, data: input });
}

export async function deleteTimelineEntry(id: string) {
  const exists = await prisma.timelineEntry.findUnique({ where: { id } });
  if (!exists) throw AppError.notFound("Timeline entry not found");
  await prisma.timelineEntry.delete({ where: { id } });
}
