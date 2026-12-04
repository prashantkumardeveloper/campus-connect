import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export function BrandLogo({
  href = "/",
  className,
  compact = false,
}: {
  href?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={siteConfig.name}
      className={cn(
        "inline-flex items-center gap-2.5 font-bold tracking-tight transition-opacity hover:opacity-90",
        className
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/30">
        <GraduationCap className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="text-lg text-slate-900 dark:text-white">
          Campus<span className="text-indigo-600 dark:text-indigo-400">Connect</span>
        </span>
      )}
    </Link>
  );
}
