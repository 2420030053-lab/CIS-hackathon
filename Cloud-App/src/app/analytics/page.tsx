import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAuthenticated, isAdmin } from "@/lib/authorization";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Cloud, Users } from "lucide-react";

export default async function AnalyticsPage() {
  const session = await auth();

  const [totalApps, totalUsers, categoryStats] = await Promise.all([
    prisma.application.count(),
    prisma.user.count(),
    prisma.application.groupBy({
      by: ["category"],
      _count: { id: true },
    }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Analytics</h1>

      {/* Public analytics — visible to everyone */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Platform Overview</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              <Cloud className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalApps}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsers}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Categories</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{categoryStats.length}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Applications by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {categoryStats.map((c) => (
                <div key={c.category} className="flex items-center gap-2">
                  <Badge variant="outline">{c.category}</Badge>
                  <span className="text-sm text-muted-foreground">{c._count.id}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Personalized — requires authentication */}
      {!isAuthenticated(session) && (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            Sign in to view personalized recommendations and detailed analytics for your applications.
          </CardContent>
        </Card>
      )}

      {isAuthenticated(session) && !isAdmin(session) && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Your App Analytics</h2>
          <Card>
            <CardContent className="py-6 text-sm text-muted-foreground">
              View detailed analytics for individual apps from their detail pages.
            </CardContent>
          </Card>
        </section>
      )}

      {/* Admin — system-wide analytics */}
      {isAdmin(session) && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">System Analytics (Admin)</h2>
          <AdminAnalytics />
        </section>
      )}
    </div>
  );
}

async function AdminAnalytics() {
  const recentLogs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { user: { select: { name: true, email: true } } },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Recent Audit Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No audit activity yet.</p>
        ) : (
          <div className="space-y-2">
            {recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-md border p-2 text-sm"
              >
                <div className="flex items-center gap-2">
                  <Badge
                    variant={log.action === "AUTH_FAILURE" ? "destructive" : "secondary"}
                  >
                    {log.action}
                  </Badge>
                  <span className="text-muted-foreground">{log.resource}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{log.user?.name || log.user?.email || "anonymous"}</span>
                  <span>{new Date(log.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
