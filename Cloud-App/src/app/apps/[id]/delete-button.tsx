"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export function DeleteAppButton({ appId }: { appId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this application?")) return;

    setLoading(true);
    const res = await fetch(`/api/applications/${appId}`, { method: "DELETE" });
    setLoading(false);

    if (res.ok) {
      router.push("/apps");
      router.refresh();
    } else {
      alert("Failed to delete application");
    }
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleDelete}
      disabled={loading}
    >
      <Trash2 className="h-4 w-4 mr-1" />
      {loading ? "Deleting..." : "Delete"}
    </Button>
  );
}
