import { db } from "@/lib/db";

/**
 * Server-only data access for reviews.
 * Every query is scoped by userId — never expose cross-tenant data.
 */

export async function getDashboardStats(userId: string) {
  const [total, completed, avg, thisMonth] = await db.$transaction([
    db.review.count({ where: { userId } }),
    db.review.count({ where: { userId, status: "COMPLETED" } }),
    db.review.aggregate({
      where: { userId, status: "COMPLETED" },
      _avg: { overallScore: true },
    }),
    db.review.count({
      where: {
        userId,
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
  ]);

  return {
    total,
    completed,
    avgScore: avg._avg.overallScore,
    thisMonth,
  };
}

export async function getRecentReviews(userId: string, limit = 5) {
  return db.review.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      title: true,
      sourceType: true,
      status: true,
      overallScore: true,
      createdAt: true,
    },
  });
}

export async function getAllReviews(userId: string, limit = 50) {
  return db.review.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      title: true,
      sourceType: true,
      status: true,
      overallScore: true,
      createdAt: true,
    },
  });
}

export async function searchReviews(
  userId: string,
  query: string,
  page: number,
  pageSize = 10
) {
  const where = {
    userId,
    ...(query
      ? { title: { contains: query, mode: "insensitive" as const } }
      : {}),
  };

  const [items, total] = await db.$transaction([
    db.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        title: true,
        sourceType: true,
        status: true,
        overallScore: true,
        createdAt: true,
      },
    }),
    db.review.count({ where }),
  ]);

  return {
    items,
    total,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getReviewById(userId: string, id: string) {
  return db.review.findFirst({
    where: { id, userId },
  });
}

export type ReviewListItem = Awaited<
  ReturnType<typeof getRecentReviews>
>[number];
