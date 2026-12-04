import Link from "next/link";
import { ArrowLeft, BookOpen, Compass } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <AppShell>
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
          <Compass className="h-8 w-8" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          404 • Page Not Found
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Looks like you wandered off campus
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          The page or resource you requested does not exist or may have been
          moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/notes">
              <BookOpen className="h-4 w-4" />
              Browse Notes Library
            </Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
