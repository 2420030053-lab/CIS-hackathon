import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { canUpdateApp, canDeleteApp, canViewApp } from "@/lib/authorization";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { DeleteAppButton } from "./delete-button";

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      owners: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
    },
  });

  if (!application) notFound();

  const session = await auth();

  if (!(await canViewApp(session, id))) {
    notFound();
  }

  const canEdit = await canUpdateApp(session, id);
  const canDelete = await canDeleteApp(session, id);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/apps"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to catalog
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="text-2xl">{application.name}</CardTitle>
              <div className="flex gap-2">
                <Badge
                  variant={
                    application.status === "ACTIVE" ? "default" :
                    application.status === "DEPRECATED" ? "destructive" : "secondary"
                  }
                >
                  {application.status}
                </Badge>
                <Badge variant="outline">{application.category}</Badge>
                <Badge variant="outline">{application.provider}</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              {canEdit && (
                <Link href={`/apps/${id}/edit`}>
                  <Button variant="outline" size="sm">
                    <Pencil className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                </Link>
              )}
              {canDelete && <DeleteAppButton appId={id} />}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground">{application.description}</p>
          </div>

          {application.website && (
            <div>
              <h3 className="font-semibold mb-2">Website</h3>
              <a
                href={application.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                {application.website}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          <div>
            <h3 className="font-semibold mb-2">Owners</h3>
            <div className="flex flex-wrap gap-2">
              {application.owners.map((o) => (
                <Badge key={o.id} variant="secondary">
                  {o.user.name || o.user.email}
                </Badge>
              ))}
            </div>
          </div>

          <div className="text-xs text-muted-foreground">
            Added {new Date(application.createdAt).toLocaleDateString()} · Last updated{" "}
            {new Date(application.updatedAt).toLocaleDateString()}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
