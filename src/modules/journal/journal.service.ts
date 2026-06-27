import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/AppError";
import { JournalPostInput } from "./journal.validators";

export type ListJournalParams = {
  page: number;
  pageSize: number;
  category?: string;
  search?: string;
  includeUnpublished: boolean;
};

export async function listPosts(params: ListJournalParams) {
  const { page, pageSize, category, search, includeUnpublished } = params;

  const where: Prisma.JournalPostWhereInput = {
    ...(includeUnpublished ? {} : { published: true }),
    ...(category ? { category } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { excerpt: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.journalPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.journalPost.count({ where }),
  ]);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getPostBySlug(slug: string) {
  const post = await prisma.journalPost.findUnique({ where: { slug } });
  if (!post || !post.published) throw AppError.notFound("Journal post not found");
  return post;
}

export async function getPostById(id: string) {
  const post = await prisma.journalPost.findUnique({ where: { id } });
  if (!post) throw AppError.notFound("Journal post not found");
  return post;
}

export async function createPost(input: JournalPostInput) {
  const existing = await prisma.journalPost.findUnique({ where: { slug: input.slug } });
  if (existing) throw AppError.conflict("A journal post with this slug already exists");

  const publishedAt = input.published ? input.publishedAt ?? new Date() : null;
  return prisma.journalPost.create({ data: { ...input, publishedAt } });
}

export async function updatePost(id: string, input: Partial<JournalPostInput>) {
  const existing = await getPostById(id);

  if (input.slug) {
    const slugTaken = await prisma.journalPost.findUnique({ where: { slug: input.slug } });
    if (slugTaken && slugTaken.id !== id) throw AppError.conflict("A journal post with this slug already exists");
  }

  // Stamp publishedAt the first time a post transitions to published.
  let publishedAt = input.publishedAt;
  if (input.published && !existing.publishedAt) {
    publishedAt = publishedAt ?? new Date();
  }

  return prisma.journalPost.update({ where: { id }, data: { ...input, ...(publishedAt ? { publishedAt } : {}) } });
}

export async function deletePost(id: string) {
  await getPostById(id);
  await prisma.journalPost.delete({ where: { id } });
}
