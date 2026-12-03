// Prisma 7: requires PostgreSQL adapter when datasource URL is defined in prisma.config.ts

// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

// `next build` loads this file while collecting page data, before any
// request is made. Skip the check during the build; it still runs when
// the app is actually serving requests.
const isNextBuild = process.env.NEXT_PHASE === "phase-production-build";

if (!connectionString && !isNextBuild) {
  throw new Error("DATABASE_URL is not set");
}

// PrismaPg doesn't connect until the first query, so an empty string
// is safe during the build.
const adapter = new PrismaPg({ connectionString: connectionString ?? "" });

// Next.js dev mode + hot reload safe singleton pattern
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

if (!globalForPrisma.prisma) {
  globalForPrisma.prisma = prisma;
}

export default prisma;