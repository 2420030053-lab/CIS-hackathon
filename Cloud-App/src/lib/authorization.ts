import { Session } from "next-auth";
import { prisma } from "@/lib/prisma";

export function isAuthenticated(session: Session | null): boolean {
  return !!session?.user?.id;
}

export function isAdmin(session: Session | null): boolean {
  return session?.user?.role === "ADMIN";
}

export async function isOwner(
  session: Session | null,
  applicationId: string
): Promise<boolean> {
  if (!session?.user?.id) return false;
  const ownership = await prisma.applicationOwner.findUnique({
    where: {
      userId_applicationId: {
        userId: session.user.id,
        applicationId,
      },
    },
  });
  return !!ownership;
}

// --- Permission functions matching the auth-map matrix ---

export function canAddApp(session: Session | null): boolean {
  return isAuthenticated(session);
}

export async function canUpdateApp(
  session: Session | null,
  applicationId: string
): Promise<boolean> {
  if (isAdmin(session)) return true;
  return isOwner(session, applicationId);
}

export async function canDeleteApp(
  session: Session | null,
  applicationId: string
): Promise<boolean> {
  if (isAdmin(session)) return true;
  return isOwner(session, applicationId);
}

export function canTransferOwnership(session: Session | null): boolean {
  return isAdmin(session);
}

export function canViewPersonalizedRecommendations(
  session: Session | null
): boolean {
  return isAuthenticated(session);
}

export async function canViewOwnedAppAnalytics(
  session: Session | null,
  applicationId: string
): Promise<boolean> {
  if (isAdmin(session)) return true;
  return isOwner(session, applicationId);
}

export function canViewSystemAnalytics(session: Session | null): boolean {
  return isAdmin(session);
}

export function canManageOwnProfile(session: Session | null): boolean {
  return isAuthenticated(session);
}

export function canManageAllUsers(session: Session | null): boolean {
  return isAdmin(session);
}

export async function canViewApp(
  session: Session | null,
  applicationId: string
): Promise<boolean> {
  if (isAdmin(session)) return true;

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    select: { status: true },
  });

  if (!application) return false;

  if (application.status === "ACTIVE") return true;

  return isOwner(session, applicationId);
}
