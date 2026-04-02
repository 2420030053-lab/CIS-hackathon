"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  ownedApplications: { application: { id: string; name: string; category: string; status: string } }[];
}

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (session?.user?.id) {
      fetch(`/api/users/${session.user.id}`)
        .then((r) => r.json())
        .then(setProfile);
    }
  }, [session?.user?.id]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formData = new FormData(e.currentTarget);
    const res = await fetch(`/api/users/${session!.user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name") as string,
        email: formData.get("email") as string,
      }),
    });

    setLoading(false);

    if (res.ok) {
      setMessage("Profile updated successfully");
      await update();
    } else {
      const data = await res.json();
      setMessage(data.error || "Failed to update profile");
    }
  }

  if (!profile) return <div className="text-center py-12 text-muted-foreground">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">My Profile</h1>

      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {message && (
              <div className="rounded-md bg-muted p-3 text-sm">{message}</div>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" defaultValue={profile.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" defaultValue={profile.email} />
            </div>
            <div className="flex items-center gap-2">
              <Label>Role</Label>
              <Badge variant="secondary">{profile.role}</Badge>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Update Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {profile.ownedApplications.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              You don&apos;t own any applications yet.{" "}
              <Link href="/apps/new" className="text-primary hover:underline">
                Add one
              </Link>
            </p>
          ) : (
            <div className="space-y-2">
              {profile.ownedApplications.map((o) => (
                <Link
                  key={o.application.id}
                  href={`/apps/${o.application.id}`}
                  className="flex items-center justify-between rounded-md border p-3 hover:bg-accent transition-colors"
                >
                  <span className="font-medium">{o.application.name}</span>
                  <div className="flex gap-2">
                    <Badge variant="outline">{o.application.category}</Badge>
                    <Badge
                      variant={o.application.status === "ACTIVE" ? "default" : "secondary"}
                    >
                      {o.application.status}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
