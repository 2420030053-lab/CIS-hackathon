import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canViewSystemAnalytics } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (!canViewSystemAnalytics(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [totalApps, totalUsers, recentLogs] = await Promise.all([
    prisma.application.count(),
    prisma.user.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  return NextResponse.json({
    totalApps,
    totalUsers,
    totalAuditLogs: await prisma.auditLog.count(),
    recentActivity: recentLogs,
    systemHealth: "healthy",
  });
}
