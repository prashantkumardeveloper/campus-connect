import Link from "next/link";
import { Mail, Phone, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#09090f]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand Description */}
          <div className="space-y-3 md:col-span-5">
            <BrandLogo href="/" />
            <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {siteConfig.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Developed by {siteConfig.developerName}</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  href="/notes"
                  className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Notes Library
                </Link>
              </li>
              <li>
                <Link
                  href="/doubts"
                  className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  AI Doubt Solver
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Campus Events
                </Link>
              </li>
              <li>
                <Link
                  href="/community"
                  className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Student Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div className="md:col-span-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Account
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Student Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/settings"
                  className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Preferences
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support Summary */}
          <div className="md:col-span-3">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Developer &amp; Support
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Need help with {siteConfig.name} or want to share feedback? Reach
              out directly to {siteConfig.developerName}.
            </p>
          </div>
        </div>

        {/* Contact & Support Cards Section */}
        <div className="mt-10 rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/70 p-5 shadow-sm dark:border-indigo-900/50 dark:from-indigo-950/30 dark:via-[#11131f] dark:to-violet-950/25 sm:p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                Contact &amp; Support
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Direct developer support for students and campus administrators
              </p>
            </div>
            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              Developed by {siteConfig.developerName}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Support Email Card */}
            <a
              href={siteConfig.emailUrl}
              className="group flex min-w-0 items-start gap-3.5 rounded-xl border border-slate-200/90 bg-white p-4 transition-all hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-indigo-600"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Support Email
                </p>
                <p className="mt-1 text-sm font-semibold text-indigo-700 [overflow-wrap:anywhere] transition-colors group-hover:text-indigo-600 dark:text-indigo-300 dark:group-hover:text-indigo-200">
                  {siteConfig.supportEmail}
                </p>
              </div>
            </a>

            {/* Support Mobile Card */}
            <a
              href={siteConfig.phoneUrl}
              className="group flex min-w-0 items-start gap-3.5 rounded-xl border border-slate-200/90 bg-white p-4 transition-all hover:border-violet-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-violet-600"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-sm shadow-violet-500/20">
                <Phone className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Support Phone
                </p>
                <p className="mt-1 text-sm font-semibold text-violet-700 transition-colors group-hover:text-violet-600 dark:text-violet-300 dark:group-hover:text-violet-200">
                  {siteConfig.supportPhone}
                </p>
              </div>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. Developed by{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {siteConfig.developerName}
            </span>
            .
          </p>
          <p>Next.js App Router • TypeScript • MongoDB • Cloudinary • OpenAI</p>
        </div>
      </div>
    </footer>
  );
}
