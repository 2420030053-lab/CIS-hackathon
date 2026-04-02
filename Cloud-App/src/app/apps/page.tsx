import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/authorization";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default async function AppsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; provider?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = params.q || "";
  const category = params.category || "";
  const provider = params.provider || "";
  const page = parseInt(params.page || "1");
  const limit = 12;

  const session = await auth();
  const admin = isAdmin(session);

  const where: Record<string, unknown> = {};
  if (!admin) {
    where.status = "ACTIVE";
  }

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
    ];
  }
  if (category) where.category = category;
  if (provider) where.provider = provider;

  const [applications, total, categories, providers] = await Promise.all([
    prisma.application.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.application.count({ where }),
    prisma.application.findMany({ select: { category: true }, distinct: ["category"] }),
    prisma.application.findMany({ select: { provider: true }, distinct: ["provider"] }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Application Catalog</h1>
        <span className="text-sm text-muted-foreground">{total} applications</span>
      </div>

      <form className="flex flex-wrap gap-3" action="/apps" method="GET">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            name="q"
            placeholder="Search applications..."
            defaultValue={q}
            className="pl-9"
          />
        </div>
        <select
          name="category"
          defaultValue={category}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.category} value={c.category}>{c.category}</option>
          ))}
        </select>
        <select
          name="provider"
          defaultValue={provider}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="">All Providers</option>
          {providers.map((p) => (
            <option key={p.provider} value={p.provider}>{p.provider}</option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
        >
          Search
        </button>
      </form>

      {applications.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No applications found. Try a different search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {applications.map((app) => (
            <Link key={app.id} href={`/apps/${app.id}`}>
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{app.name}</CardTitle>
                    <Badge
                      variant={
                        app.status === "ACTIVE" ? "default" :
                        app.status === "DEPRECATED" ? "destructive" : "secondary"
                      }
                    >
                      {app.status}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">{app.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Badge variant="outline">{app.category}</Badge>
                    <Badge variant="outline">{app.provider}</Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/apps?q=${q}&category=${category}&provider=${provider}&page=${p}`}
              className={`inline-flex items-center justify-center h-9 w-9 rounded-md text-sm ${
                p === page ? "bg-primary text-primary-foreground" : "border hover:bg-accent"
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
