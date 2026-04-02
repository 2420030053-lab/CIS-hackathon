import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";
import { AnimatedMain } from "@/components/animated-main";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cloud Application Catalog",
  description: "Discover, manage, and catalog cloud applications",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background antialiased">
        <Providers>
          <Navbar />
          <AnimatedMain>{children}</AnimatedMain>
        </Providers>
      </body>
    </html>
  );
}
