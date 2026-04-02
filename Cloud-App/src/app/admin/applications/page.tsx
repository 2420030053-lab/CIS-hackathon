"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Pencil, Trash2, UserPlus } from "lucide-react";

interface AppRow {
  id: string;
  name: string;
  category: string;
  provider: string;
  status: string;
  owners: { user: { id: string; name: string | null; email: string } }[];
}

export default function AdminAppsPage() {
  const [apps, setApps] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [ownerDialog, setOwnerDialog] = useState<{ appId: string; appName: string } | null>(null);
  const [newOwnerEmail, setNewOwnerEmail] = useState("");

  useEffect(() => {
    fetch("/api/applications?limit=100")
      .then((r) => r.json())
      .then((data) => {
        setApps(data.applications);
        setLoading(false);
      });
  }, []);

  async function handleDelete(appId: string) {
    if (!confirm("Are you sure you want to delete this application?")) return;
    const res = await fetch(`/api/applications/${appId}`, { method: "DELETE" });
    if (res.ok) {
      setApps((prev) => prev.filter((a) => a.id !== appId));
    }
  }

  async function handleAddOwner() {
    if (!ownerDialog || !newOwnerEmail) return;

    // First find user by email (we'll use a simple approach)
    const usersRes = await fetch("/api/users");
    const users = await usersRes.json();
    const user = users.find((u: { email: string }) => u.email === newOwnerEmail);

    if (!user) {
      alert("User not found");
      return;
    }

    const res = await fetch(`/api/applications/${ownerDialog.appId}/owners`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id }),
    });

    if (res.ok) {
      // Refresh the apps list
      const appsRes = await fetch("/api/applications?limit=100");
      const data = await appsRes.json();
      setApps(data.applications);
      setOwnerDialog(null);
      setNewOwnerEmail("");
    } else {
      const data = await res.json();
      alert(data.error || "Failed to add owner");
    }
  }

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Manage Applications</h1>

      {ownerDialog && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="text-sm">Add Owner to {ownerDialog.appName}</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Input
              placeholder="User email"
              value={newOwnerEmail}
              onChange={(e) => setNewOwnerEmail(e.target.value)}
            />
            <Button onClick={handleAddOwner}>Add</Button>
            <Button variant="outline" onClick={() => setOwnerDialog(null)}>
              Cancel
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">{apps.length} applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Name</th>
                  <th className="text-left py-2 font-medium">Category</th>
                  <th className="text-left py-2 font-medium">Provider</th>
                  <th className="text-left py-2 font-medium">Status</th>
                  <th className="text-left py-2 font-medium">Owners</th>
                  <th className="text-right py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((app) => (
                  <tr key={app.id} className="border-b">
                    <td className="py-2 font-medium">
                      <Link href={`/apps/${app.id}`} className="hover:underline">
                        {app.name}
                      </Link>
                    </td>
                    <td className="py-2">
                      <Badge variant="outline">{app.category}</Badge>
                    </td>
                    <td className="py-2">
                      <Badge variant="outline">{app.provider}</Badge>
                    </td>
                    <td className="py-2">
                      <Badge
                        variant={
                          app.status === "ACTIVE" ? "default" :
                          app.status === "DEPRECATED" ? "destructive" : "secondary"
                        }
                      >
                        {app.status}
                      </Badge>
                    </td>
                    <td className="py-2">
                      <div className="flex flex-wrap gap-1">
                        {app.owners.map((o) => (
                          <Badge key={o.user.id} variant="secondary" className="text-xs">
                            {o.user.name || o.user.email}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-2 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setOwnerDialog({ appId: app.id, appName: app.name })
                          }
                          title="Add owner"
                        >
                          <UserPlus className="h-4 w-4" />
                        </Button>
                        <Link href={`/apps/${app.id}/edit`}>
                          <Button variant="ghost" size="icon" title="Edit">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(app.id)}
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
