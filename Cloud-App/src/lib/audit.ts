import { prisma } from "@/lib/prisma";

export async function logAuditEvent({
  userId,
  action,
  resource,
  detail,
}: {
  userId?: string | null;
  action: string;
  resource: string;
  detail?: string;
}) {
  await prisma.auditLog.create({
    data: {
      userId: userId ?? null,
      action,
      resource,
      detail: detail ?? null,
    },
  });
}
