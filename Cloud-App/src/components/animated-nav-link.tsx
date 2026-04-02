"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface AnimatedNavLinkProps {
  href: string;
  children: React.ReactNode;
}

export function AnimatedNavLink({ href, children }: AnimatedNavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link href={href} className="relative block">
      <motion.div
        whileHover={{ y: -2 }}
        className={cn(
          "text-muted-foreground transition-colors hover:text-foreground",
          isActive && "text-foreground"
        )}
      >
        {children}
      </motion.div>
      {isActive && (
        <motion.div
          className="absolute bottom-[-2px] left-0 h-[2px] w-full bg-primary"
          layoutId="underline"
          transition={{ duration: 0.3 }}
        />
      )}
    </Link>
  );
}
