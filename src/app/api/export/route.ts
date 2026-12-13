import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [categories, templates, runs] = await Promise.all([
    prisma.category.findMany({ where: { userId: user.id } }),
    prisma.checklistTemplate.findMany({
      where: { userId: user.id },
      include: { category: true, items: true, recurrence: true },
    }),
    prisma.checklistRun.findMany({
      where: { userId: user.id },
      include: { items: true, template: true },
    }),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    user: { name: user.name, email: user.email, timezone: user.timezone },
    categories,
    templates,
    runs,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="planner-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
