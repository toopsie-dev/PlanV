import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_EMAIL;
  const password = process.env.SEED_PASSWORD;
  if (!email || !password) throw new Error("Set SEED_EMAIL and SEED_PASSWORD before running the seed.");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Seed user already exists; no changes made.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.appState.create({ data: { id: 1 } });
    await tx.user.create({
      data: {
        email,
        name: process.env.SEED_NAME ?? "PlanV User",
        passwordHash: hashPassword(password),
      },
    });
  });

  console.log(`Created empty planner account for ${email}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
