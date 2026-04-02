import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Cloud, Search, Shield, BarChart3 } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-20">
      <div className="flex flex-col items-center gap-4 text-center">
        <Cloud className="h-16 w-16 text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">
          Cloud Application Catalog
        </h1>
        <p className="max-w-lg text-lg text-muted-foreground">
          Discover, manage, and catalog cloud applications across AWS, Azure,
          GCP, and more. Get personalized recommendations based on your usage.
        </p>
      </div>

      <div className="flex gap-4">
        <Link href="/apps">
          <Button size="lg">
            <Search className="mr-2 h-4 w-4" />
            Browse Catalog
          </Button>
        </Link>
        <Link href="/auth/register">
          <Button variant="outline" size="lg">
            Get Started
          </Button>
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
        <div className="flex flex-col items-center gap-2 text-center">
          <Search className="h-8 w-8 text-muted-foreground" />
          <h3 className="font-semibold">Search & Discover</h3>
          <p className="text-sm text-muted-foreground">
            Browse and search cloud applications by category, provider, or keyword.
          </p>
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <Shield className="h-8 w-8 text-muted-foreground" />
          <h3 className="font-semibold">Manage Your Apps</h3>
          <p className="text-sm text-muted-foreground">
            Add and manage your cloud applications with full owner controls.
          </p>
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <BarChart3 className="h-8 w-8 text-muted-foreground" />
          <h3 className="font-semibold">Analytics & Insights</h3>
          <p className="text-sm text-muted-foreground">
            Get detailed analytics and personalized recommendations.
          </p>
        </div>
      </div>
    </div>
  );
}
