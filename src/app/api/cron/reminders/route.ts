import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCronSecret, safeSecretEqual } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  let secret: string;
  try {
    secret = getCronSecret();
  } catch {
    return false;
  }
  return safeSecretEqual(request.headers.get("authorization") ?? "", `Bearer ${secret}`);
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export async function GET(request: Request): Promise<Response> {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const rules = await prisma.recurrenceRule.findMany({
    where: {
      enabled: true,
      nextDueAt: { lte: now },
      template: { archived: false },
    },
    include: {
      template: { include: { items: { orderBy: { position: "asc" } } } },
    },
  });

  let created = 0;
  let skipped = 0;

  for (const rule of rules) {
    const template = rule.template;
    const activeRun = await prisma.checklistRun.findFirst({
      where: { templateId: template.id, status: "IN_PROGRESS" },
      select: { id: true },
    });
    if (activeRun) {
      skipped += 1;
      continue;
    }

    try {
      await prisma.checklistRun.create({
        data: {
          userId: template.userId,
          templateId: template.id,
          title: template.name,
          items: {
            create: template.items.map((item, position) => ({
              label: item.label,
              position,
            })),
          },
        },
      });
      created += 1;
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        skipped += 1;
        continue;
      }
      throw error;
    }
  }

  return NextResponse.json({ ok: true, created, skipped, checkedAt: now.toISOString() });
}
