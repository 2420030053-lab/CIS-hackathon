import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { canTransferOwnership } from "@/lib/authorization";
import { logAuditEvent } from "@/lib/audit";
import { ownershipSchema } from "@/lib/validations";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();

  if (!canTransferOwnership(session)) {
    await logAuditEvent({
      userId: session?.user?.id,
      action: "AUTH_FAILURE",
      resource: `application:${id}:owners`,
      detail: "Unauthorized attempt to assign ownership",
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = ownershipSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { userId } = parsed.data;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const existing = await prisma.applicationOwner.findUnique({
      where: { userId_applicationId: { userId, applicationId: id } },
    });
    if (existing) {
      return NextResponse.json(
        { error: "User is already an owner" },
        { status: 409 }
      );
    }

    const ownership = await prisma.applicationOwner.create({
      data: { userId, applicationId: id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    await logAuditEvent({
      userId: session?.user?.id,
      action: "ADD_OWNER",
      resource: `application:${id}`,
      detail: `Added owner ${userId}`,
    });

    return NextResponse.json(ownership, { status: 201 });
  } catch (error) {
    console.error("assign ownership failed", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();

  if (!canTransferOwnership(session)) {
    await logAuditEvent({
      userId: session?.user?.id,
      action: "AUTH_FAILURE",
      resource: `application:${id}:owners`,
      detail: "Unauthorized attempt to remove ownership",
    });
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = ownershipSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { userId } = parsed.data;

    const existing = await prisma.applicationOwner.findUnique({
      where: { userId_applicationId: { userId, applicationId: id } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Ownership not found" }, { status: 404 });
    }

    await prisma.applicationOwner.delete({
      where: { userId_applicationId: { userId, applicationId: id } },
    });

    await logAuditEvent({
      userId: session?.user?.id,
      action: "REMOVE_OWNER",
      resource: `application:${id}`,
      detail: `Removed owner ${userId}`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("remove ownership failed", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
