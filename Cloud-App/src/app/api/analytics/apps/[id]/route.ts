import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canViewOwnedAppAnalytics } from "@/lib/authorization";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();

  if (!(await canViewOwnedAppAnalytics(session, id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Stub analytics data
  return NextResponse.json({
    applicationId: id,
    views: Math.floor(Math.random() * 1000) + 100,
    uniqueVisitors: Math.floor(Math.random() * 500) + 50,
    avgSessionDuration: `${Math.floor(Math.random() * 5) + 1}m ${Math.floor(Math.random() * 60)}s`,
    topReferrers: ["Google", "GitHub", "Direct"],
    weeklyTrend: [120, 150, 130, 170, 190, 160, 200],
  });
}
