"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

const CATEGORIES = ["Storage", "Compute", "Database", "Containers", "Networking", "Security", "Analytics", "AI/ML", "DevOps"];
const PROVIDERS = ["AWS", "Azure", "GCP", "Multi-Cloud", "Other"];

interface AppFormProps {
  mode: "create" | "edit";
  appId?: string;
  defaultValues?: {
    name: string;
    description: string;
    category: string;
    provider: string;
    website: string;
    logoUrl: string;
    status: string;
  };
}

export function AppForm({ mode, appId, defaultValues }: AppFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const body = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as string,
      provider: formData.get("provider") as string,
      website: formData.get("website") as string,
      logoUrl: formData.get("logoUrl") as string,
      status: formData.get("status") as string,
    };

    const url = mode === "create" ? "/api/applications" : `/api/applications/${appId}`;
    const method = mode === "create" ? "POST" : "PUT";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
    } else {
      const app = await res.json();
      router.push(`/apps/${app.id}`);
      router.refresh();
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required defaultValue={defaultValues?.name} placeholder="Application name" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" required defaultValue={defaultValues?.description} placeholder="Describe the application" rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select id="category" name="category" required defaultValue={defaultValues?.category || ""}>
                <option value="" disabled>Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="provider">Provider</Label>
              <Select id="provider" name="provider" required defaultValue={defaultValues?.provider || ""}>
                <option value="" disabled>Select provider</option>
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="website">Website (optional)</Label>
            <Input id="website" name="website" type="url" defaultValue={defaultValues?.website} placeholder="https://..." />
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">Logo URL (optional)</Label>
            <Input id="logoUrl" name="logoUrl" type="url" defaultValue={defaultValues?.logoUrl} placeholder="https://..." />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select id="status" name="status" defaultValue={defaultValues?.status || "ACTIVE"}>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="DEPRECATED">Deprecated</option>
            </Select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>
              {mode === "create" ? "Add Application" : "Save Changes"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
