import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canViewPersonalizedRecommendations } from "@/lib/authorization";

export async function GET() {
  const session = await auth();

  // Generic recommendations: latest apps (available to all)
  const latestApps = await prisma.application.findMany({
    where: { status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    take: 6,
    select: { id: true, name: true, description: true, category: true, provider: true },
  });

  const response: Record<string, unknown> = {
    generic: latestApps,
  };

  // Personalized recommendations: only for authenticated users
  if (canViewPersonalizedRecommendations(session)) {
    // Stub: recommend apps in categories the user already owns apps in
    const userApps = await prisma.applicationOwner.findMany({
      where: { userId: session!.user.id },
      include: { application: { select: { category: true } } },
    });

    const userCategories = [...new Set(userApps.map((a) => a.application.category))];

    const personalized = await prisma.application.findMany({
      where: {
        status: "ACTIVE",
        category: { in: userCategories.length > 0 ? userCategories : ["Compute"] },
        owners: { none: { userId: session!.user.id } },
      },
      take: 4,
      select: { id: true, name: true, description: true, category: true, provider: true },
    });

    response.personalized = personalized;
  }

  return NextResponse.json(response);
}
