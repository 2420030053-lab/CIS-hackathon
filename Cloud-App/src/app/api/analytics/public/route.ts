import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [totalApps, totalUsers, categoryStats] = await Promise.all([
    prisma.application.count(),
    prisma.user.count(),
    prisma.application.groupBy({
      by: ["category"],
      _count: { id: true },
    }),
  ]);

  return NextResponse.json({
    totalApps,
    totalUsers,
    categories: categoryStats.map((c) => ({
      name: c.category,
      count: c._count.id,
    })),
  });
}
