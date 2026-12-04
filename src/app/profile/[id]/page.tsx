"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatRelativeTime, getInitials } from "@/lib/utils";
import type { NoteDTO, PostDTO } from "@/types";

interface PublicProfileResponse {
  profile: {
    id: string;
    name: string;
    avatar: string;
    bio: string;
    college: string;
    department: string;
    course: string;
    semester: number;
    role: string;
    createdAt: string;
  };
  notes: NoteDTO[];
  posts: PostDTO[];
}

export default function PublicStudentProfilePage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<PublicProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/users/${params.id}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Profile not found");
        if (active) setData(json);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load student profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    if (params.id) void load();
    return () => {
      active = false;
    };
  }, [params.id]);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/community">
            <ArrowLeft className="h-4 w-4" />
            Back to Community
          </Link>
        </Button>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
            Loading student profile...
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : data ? (
          <div className="space-y-6">
            <Card>
              <CardContent className="flex flex-col items-start gap-6 p-6 sm:flex-row sm:items-center">
                <Avatar className="h-20 w-20">
                  <AvatarImage
                    src={data.profile.avatar}
                    alt={data.profile.name}
                  />
                  <AvatarFallback className="text-xl">
                    {getInitials(data.profile.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold">{data.profile.name}</h1>
                    <Badge
                      variant={
                        data.profile.role === "admin" ? "violet" : "default"
                      }
                    >
                      {data.profile.role}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {data.profile.course} • Semester {data.profile.semester} •{" "}
                    {data.profile.department}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {data.profile.college}
                  </p>
                  {data.profile.bio && (
                    <p className="max-w-2xl pt-1 text-sm text-slate-700 dark:text-slate-300">
                      {data.profile.bio}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    Uploaded Notes ({data.notes.length})
                  </CardTitle>
                  <CardDescription>
                    Recent study PDFs shared by {data.profile.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.notes.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No notes shared yet.
                    </p>
                  ) : (
                    data.notes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-xl border border-slate-200/80 p-3 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="default">{note.category}</Badge>
                          <span className="text-xs text-slate-400">
                            {note.downloads} downloads
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold">
                          {note.title}
                        </p>
                        <p className="text-xs text-slate-500">{note.subject}</p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MessageSquare className="h-4 w-4 text-violet-600" />
                    Community Posts ({data.posts.length})
                  </CardTitle>
                  <CardDescription>
                    Recent discussions started by {data.profile.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.posts.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No community posts yet.
                    </p>
                  ) : (
                    data.posts.map((post) => (
                      <div
                        key={post.id}
                        className="rounded-xl border border-slate-200/80 p-3 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="neutral">{post.subject}</Badge>
                          <span className="text-xs text-slate-400">
                            {formatRelativeTime(post.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold">
                          {post.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {post.content}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
