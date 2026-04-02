import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { canUpdateApp, canDeleteApp, canViewApp } from "@/lib/authorization";
import { logAuditEvent } from "@/lib/audit";
import { applicationSchema } from "@/lib/validations";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      owners: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
    },
  });

  if (!application) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const session = await auth();
  if (!(await canViewApp(session, id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(application);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();

  if (!(await canUpdateApp(session, id))) {
    await logAuditEvent({
      userId: session?.user?.id,
      action: "AUTH_FAILURE",
      resource: `application:${id}`,
      detail: "Unauthorized attempt to update application",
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

    const application = await prisma.application.update({
      where: { id },
      data: {
        ...parsed.data,
        website: parsed.data.website || null,
        logoUrl: parsed.data.logoUrl || null,
      },
      include: {
        owners: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    return NextResponse.json(application);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();

  if (!(await canDeleteApp(session, id))) {
    await logAuditEvent({
      userId: session?.user?.id,
      action: "AUTH_FAILURE",
      resource: `application:${id}`,
      detail: "Unauthorized attempt to delete application",
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.application.delete({ where: { id } });

  await logAuditEvent({
    userId: session?.user?.id,
    action: "DELETE_APP",
    resource: `application:${id}`,
  });

  return NextResponse.json({ success: true });
}
