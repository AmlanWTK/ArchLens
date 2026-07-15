import { PrismaClient } from "@prisma/client";

/**
 * Prisma singleton — prevents connection exhaustion from
 * Next.js hot-reload creating a new client per reload in dev.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
