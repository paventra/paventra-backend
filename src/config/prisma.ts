import { PrismaClient } from "@prisma/client";
import { env } from "@/config/env";

// Standard Prisma-in-dev singleton pattern: tsx watch / nodemon-style
// restarts would otherwise create a fresh PrismaClient (and a fresh
// connection pool) on every file save.
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  global.__prisma ??
  new PrismaClient({
    log: env.isProd ? ["error", "warn"] : ["error", "warn"],
  });

if (!env.isProd) {
  global.__prisma = prisma;
}
