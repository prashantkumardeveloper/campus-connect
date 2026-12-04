import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  FileText,
  GraduationCap,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Verified Notes Library",
    description:
      "Search and filter peer-shared lecture PDFs, exam prep banks, and lab manuals by subject, semester, and department.",
    accent: "from-indigo-500 to-indigo-600",
  },
  {
    icon: Bot,
    title: "AI Academic Doubt Solver",
    description:
      "Ask subject-specific questions, debug algorithms, and get step-by-step explanations with persistent chat history.",
    accent: "from-violet-500 to-purple-600",
  },
  {
    icon: Calendar,
    title: "Campus Events Hub",
    description:
      "Discover hackathons, technical workshops, and career fairs with one-click registration and capacity tracking.",
    accent: "from-blue-500 to-indigo-600",
  },
  {
    icon: MessageSquare,
    title: "Student Community Feed",
    description:
      "Collaborate in subject-based discussions, form hackathon teams, comment on threads, and connect with peers.",
    accent: "from-purple-500 to-pink-600",
  },
  {
    icon: ShieldCheck,
    title: "Admin Moderation & RBAC",
    description:
      "Role-based access control, content reporting workflows, event management, and server-side file validation.",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    icon: Sparkles,
    title: "Built for Modern Campuses",
    description:
      "Responsive mobile-first UI with instant dark/light mode, bookmarks, download analytics, and student profiles.",
    accent: "from-amber-500 to-orange-600",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create Your Student Profile",
    description:
      "Sign up with your college, department, course, and semester to unlock personalized resources and community channels.",
    icon: GraduationCap,
  },
  {
    step: "02",
    title: "Share Notes & Ask AI Doubts",
    description:
      "Upload PDF notes with Cloudinary storage, bookmark top exam guides, or chat with the AI Doubt Solver anytime.",
    icon: UploadCloud,
  },
  {
    step: "03",
    title: "Join Events & Collaborate",
    description:
      "Register for upcoming hackathons and workshops, discuss coursework with classmates, and build your campus network.",
    icon: Users,
  },
];

export default function LandingPage() {
  return (
    <AppShell>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white dark:border-slate-800/70 dark:bg-[#09090f]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 -z-0 flex justify-center overflow-hidden blur-3xl"
        >
          <div className="h-[340px] w-[720px] rounded-full bg-gradient-to-tr from-indigo-500/20 via-violet-500/20 to-sky-400/15 dark:from-indigo-500/25 dark:via-violet-600/20" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <Badge variant="default" className="px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                University SaaS Platform for Academic Collaboration
              </Badge>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
                Your Entire Campus{" "}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-purple-400">
                  Knowledge Hub
                </span>{" "}
                in One Workspace
              </h1>

              <p className="max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                CampusConnect brings together peer-verified PDF notes, an
                AI-powered academic doubt solver, live campus event
                registrations, and subject-driven student discussions—built with
                enterprise security and speed.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="lg" asChild>
                  <Link href="/register">
                    Join CampusConnect
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/notes">Browse Notes Library</Link>
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <Link href="/login">Student Sign In</Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Server-Validated PDFs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  OpenAI Doubt Assistant
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Role-Based Admin Moderation
                </span>
              </div>
            </div>

            {/* Hero Workspace Preview Card */}
            <div className="lg:col-span-5">
              <div className="animate-float-slow rounded-3xl border border-indigo-200/70 bg-gradient-to-b from-white to-indigo-50/40 p-5 shadow-xl shadow-indigo-500/10 dark:border-indigo-900/50 dark:from-[#121526] dark:to-[#0f111c]">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <Badge variant="neutral">Sample Preview</Badge>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            DSA Graphs &amp; DP Guide.pdf
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Semester 4 • Computer Science
                          </p>
                        </div>
                      </div>
                      <Badge variant="success">148 Downloads</Badge>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-violet-200/80 bg-violet-50/60 p-4 dark:border-violet-900/60 dark:bg-violet-950/30">
                    <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-violet-300">
                      <Bot className="h-4 w-4" />
                      AI Doubt Solver
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      &ldquo;Tabulation fills DP states iteratively in O(W)
                      space, avoiding recursion stack limits on large inputs.&rdquo;
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Upcoming Event
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        CampusHack 2026
                      </p>
                      <p className="mt-0.5 text-xs text-indigo-600 dark:text-indigo-400">
                        Registration Open
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Community
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        Study Circles
                      </p>
                      <p className="mt-0.5 text-xs text-emerald-600 dark:text-emerald-400">
                        Active Threads
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="violet">Platform Capabilities</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Everything students need to succeed together
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Designed around real university workflows—from sharing semester PDFs
            to resolving late-night coding doubts and managing campus events.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="group border-slate-200/80 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-700"
              >
                <CardHeader>
                  <div
                    className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${feature.accent} text-white shadow-sm`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200/80 bg-white py-20 dark:border-slate-800/80 dark:bg-[#0d0f18]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="default">How It Works</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              From sign-up to collaboration in three steps
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-[#121524]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-2xl font-extrabold text-indigo-200 dark:text-indigo-900">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Campus Community Highlight */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-8 text-white shadow-xl sm:p-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Users className="h-3.5 w-3.5" />
              Cross-Department Campus Community
            </span>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Learn faster with peers across every semester
            </h2>
            <p className="text-base leading-relaxed text-indigo-100">
              Start subject-focused study threads, recruit hackathon teammates,
              explore verified student profiles, and keep your campus feeds
              constructive with built-in reporting and admin moderation.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white text-indigo-700 hover:bg-indigo-50"
                asChild
              >
                <Link href="/community">Explore Community Feed</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-transparent text-white hover:bg-white/10"
                asChild
              >
                <Link href="/events">View Upcoming Events</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            <Card className="border-white/15 bg-white/10 text-white backdrop-blur">
              <CardContent className="p-5">
                <p className="text-xs uppercase tracking-wider text-indigo-200">
                  Departments
                </p>
                <p className="mt-1 text-2xl font-bold">CSE, AI, ECE &amp; More</p>
                <p className="mt-1 text-xs text-indigo-100">
                  Organized by semester and subject
                </p>
              </CardContent>
            </Card>
            <Card className="border-white/15 bg-white/10 text-white backdrop-blur">
              <CardContent className="p-5">
                <p className="text-xs uppercase tracking-wider text-indigo-200">
                  AI Assistant
                </p>
                <p className="mt-1 text-2xl font-bold">24/7 Tutor</p>
                <p className="mt-1 text-xs text-indigo-100">
                  Code explanations &amp; study help
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto max-w-4xl px-4 pb-20 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Ready to elevate your university workflow?
        </h2>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Create your CampusConnect account in under a minute and access notes,
          AI doubt solving, events, and community forums.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/register">
              Create Student Account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">Sign In to Existing Account</Link>
          </Button>
        </div>
      </section>
    </AppShell>
  );
}
