import Link from "next/link";
import { BrandLogo } from "@/components/layout/logo";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#09090f]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <BrandLogo href="/" />
            <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
              A unified digital campus workspace built for university students to
              share verified study notes, solve academic doubts with AI, register
              for campus events, and collaborate across departments.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/notes" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Notes Library
                </Link>
              </li>
              <li>
                <Link href="/doubts" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  AI Doubt Solver
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Campus Events
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Student Community
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Account
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Student Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Preferences
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CampusConnect. Built for modern university collaboration.</p>
          <p>Next.js App Router • TypeScript • MongoDB • Cloudinary • OpenAI</p>
        </div>
      </div>
    </footer>
  );
}
