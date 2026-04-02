import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { canManageAllUsers } from "@/lib/authorization";

export async function GET() {
  const session = await auth();

  if (!canManageAllUsers(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { ownedApplications: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(users);
}
