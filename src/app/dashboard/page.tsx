"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookOpen,
  Bot,
  Calendar,
  Download,
  FileText,
  Loader2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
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
import { formatBytes, formatRelativeTime } from "@/lib/utils";
import type { EventDTO, NoteDTO, PostDTO } from "@/types";

interface DashboardPayload {
  stats: {
    uploadedNotesCount: number;
    bookmarkedCount: number;
    registeredEventsCount: number;
    aiChatsCount: number;
    communityPostsCount: number;
  };
  recentNotes: NoteDTO[];
  upcomingEvents: EventDTO[];
  recentPosts: PostDTO[];
  integrations: {
    openaiConfigured: boolean;
    cloudinaryConfigured: boolean;
  };
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    fetch("/api/dashboard", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Failed to load dashboard");
        }
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load dashboard."
          );
        }
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const loading = authLoading || fetching || (Boolean(user) && !data && !error);

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-indigo-200/70 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" />
                {user?.role === "admin" ? "Administrator" : "Student Workspace"}
              </span>
              {user && (
                <span className="text-xs text-indigo-100">
                  {user.course} • Sem {user.semester} • {user.department}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {user?.name || "Student"}
            </h1>
            <p className="text-sm text-indigo-100">
              {user?.college || "Your academic hub"} — stay on top of shared
              notes, AI study chats, and campus events.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="secondary"
              className="bg-white text-indigo-700 hover:bg-indigo-50"
              asChild
            >
              <Link href="/notes/upload">
                <Upload className="h-4 w-4" />
                Upload Notes
              </Link>
            </Button>
            <Button
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              asChild
            >
              <Link href="/doubts">
                <Bot className="h-4 w-4" />
                Ask AI Tutor
              </Link>
            </Button>
            {user?.role === "admin" && (
              <Button
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                asChild
              >
                <Link href="/admin">
                  <ShieldCheck className="h-4 w-4" />
                  Admin Panel
                </Link>
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
            Loading your workspace...
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : data ? (
          <>
            {/* KPI Stats Grid */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                {
                  label: "Uploaded Notes",
                  value: data.stats.uploadedNotesCount,
                  icon: FileText,
                  href: "/notes",
                  color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400",
                },
                {
                  label: "Bookmarked Notes",
                  value: data.stats.bookmarkedCount,
                  icon: Bookmark,
                  href: "/notes?bookmarked=true",
                  color: "text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-400",
                },
                {
                  label: "Registered Events",
                  value: data.stats.registeredEventsCount,
                  icon: Calendar,
                  href: "/events",
                  color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400",
                },
                {
                  label: "AI Doubt Chats",
                  value: data.stats.aiChatsCount,
                  icon: Bot,
                  href: "/doubts",
                  color: "text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400",
                },
                {
                  label: "Community Posts",
                  value: data.stats.communityPostsCount,
                  icon: MessageSquare,
                  href: "/community",
                  color: "text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <Link key={stat.label} href={stat.href}>
                    <Card className="transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-700">
                      <CardContent className="flex items-center justify-between p-5">
                        <div>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {stat.label}
                          </p>
                          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                            {stat.value}
                          </p>
                        </div>
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>

            {/* Integration Status Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#11131f]">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Service Status:
              </span>
              <Badge
                variant={
                  data.integrations.openaiConfigured ? "success" : "warning"
                }
              >
                AI Doubt Solver:{" "}
                {data.integrations.openaiConfigured
                  ? "Live OpenAI Connected"
                  : "Demo Mode (OPENAI_API_KEY unset)"}
              </Badge>
              <Badge
                variant={
                  data.integrations.cloudinaryConfigured ? "success" : "warning"
                }
              >
                PDF Storage:{" "}
                {data.integrations.cloudinaryConfigured
                  ? "Cloudinary Connected"
                  : "Cloudinary Config Required for New Uploads"}
              </Badge>
            </div>

            {/* Main Dashboard Content */}
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              {/* Recent Notes */}
              <Card className="lg:col-span-7">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      Recent Campus Notes
                    </CardTitle>
                    <CardDescription>
                      Latest approved study materials shared by peers
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/notes">
                      View All <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.recentNotes.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      No notes uploaded yet. Be the first to share!
                    </p>
                  ) : (
                    data.recentNotes.map((note) => (
                      <div
                        key={note.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 transition-colors hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-900/50 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="default">{note.category}</Badge>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Sem {note.semester} • {note.subject}
                            </span>
                          </div>
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {note.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            By {note.uploader.name} • {formatBytes(note.fileSize)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Download className="h-3.5 w-3.5" />
                            {note.downloads}
                          </span>
                          <Button size="sm" variant="outline" asChild>
                            <Link href="/notes">Open</Link>
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Upcoming Events */}
              <Card className="lg:col-span-5">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                      Upcoming Events
                    </CardTitle>
                    <CardDescription>
                      Hackathons, workshops &amp; campus seminars
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/events">
                      Explore <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.upcomingEvents.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      No upcoming events scheduled right now.
                    </p>
                  ) : (
                    data.upcomingEvents.map((event) => (
                      <div
                        key={event.id}
                        className="rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="violet">{event.category}</Badge>
                          {event.isRegistered && (
                            <Badge variant="success">Registered</Badge>
                          )}
                        </div>
                        <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                          {event.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {new Date(event.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}{" "}
                          • {event.time} • {event.venue}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Recent Community Posts */}
              <Card className="lg:col-span-12">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      Active Community Discussions
                    </CardTitle>
                    <CardDescription>
                      Collaborate with classmates across departments
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/community">
                      Open Community <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  {data.recentPosts.length === 0 ? (
                    <p className="col-span-2 py-6 text-center text-sm text-slate-500">
                      No discussions yet. Start one in the Community!
                    </p>
                  ) : (
                    data.recentPosts.map((post) => (
                      <Link
                        key={post.id}
                        href="/community"
                        className="block rounded-xl border border-slate-200/80 p-4 transition-colors hover:border-indigo-300 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:border-indigo-700 dark:hover:bg-slate-900/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="neutral">{post.subject}</Badge>
                          <span className="text-xs text-slate-400">
                            {formatRelativeTime(post.createdAt)}
                          </span>
                        </div>
                        <h4 className="mt-2 font-semibold text-slate-900 dark:text-white">
                          {post.title}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                          {post.content}
                        </p>
                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                          By {post.author.name} • {post.likesCount} likes •{" "}
                          {post.commentsCount} comments
                        </p>
                      </Link>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
