import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prismaOptions = {
  log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  __internal: {
    configOverride: (config: Record<string, unknown>) => ({
      ...config,
      // Vercel can restore a client generated during postinstall. The build
      // script regenerates it, but Next may inspect cached modules first.
      postinstall: false,
    }),
  },
} as unknown as ConstructorParameters<typeof PrismaClient>[0];

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient(prismaOptions);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
