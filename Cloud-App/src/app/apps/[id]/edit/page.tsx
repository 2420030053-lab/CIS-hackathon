import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { canUpdateApp } from "@/lib/authorization";
import { AppForm } from "@/components/app-form";

export default async function EditAppPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  if (!(await canUpdateApp(session, id))) {
    redirect("/apps");
  }

  const application = await prisma.application.findUnique({ where: { id } });
  if (!application) notFound();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Edit Application</h1>
      <AppForm
        mode="edit"
        appId={id}
        defaultValues={{
          name: application.name,
          description: application.description,
          category: application.category,
          provider: application.provider,
          website: application.website || "",
          logoUrl: application.logoUrl || "",
          status: application.status,
        }}
      />
    </div>
  );
}
