import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { canAddApp } from "@/lib/authorization";
import { logAuditEvent } from "@/lib/audit";
import { applicationSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const session = await auth();
  const isAdminUser = session?.user?.role === "ADMIN";

  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const provider = searchParams.get("provider") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};
  if (!isAdminUser) {
    Object.assign(where, { status: "ACTIVE" });
  }

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
    ];
  }
  if (category) where.category = category;
  if (provider) where.provider = provider;

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where,
      include: { owners: { include: { user: { select: { id: true, name: true, email: true } } } } },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.application.count({ where }),
  ]);

  return NextResponse.json({
    applications,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!canAddApp(session)) {
    await logAuditEvent({
      userId: session?.user?.id,
      action: "AUTH_FAILURE",
      resource: "application:create",
      detail: "Unauthorized attempt to create application",
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = applicationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const application = await prisma.application.create({
      data: {
        ...parsed.data,
        website: parsed.data.website || null,
        logoUrl: parsed.data.logoUrl || null,
        owners: {
          create: { userId: session!.user.id },
        },
      },
      include: { owners: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });

    return NextResponse.json(application, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
