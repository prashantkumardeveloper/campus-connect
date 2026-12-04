"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  Download,
  FileText,
  Flag,
  Heart,
  Loader2,
  Search,
  Trash2,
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatBytes, formatRelativeTime } from "@/lib/utils";
import type { NoteDTO } from "@/types";
import { NOTE_CATEGORIES, REPORT_REASONS, SEMESTERS } from "@/utils/constants";

function NotesLibraryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [notes, setNotes] = useState<NoteDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const [semester, setSemester] = useState("All");
  const [category, setCategory] = useState("All");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(
    searchParams.get("bookmarked") === "true"
  );
  const [mineOnly, setMineOnly] = useState(false);

  const [reportTarget, setReportTarget] = useState<NoteDTO | null>(null);
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState("");
  const [reportStatus, setReportStatus] = useState("");

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (subject.trim()) params.set("subject", subject.trim());
      if (semester !== "All") params.set("semester", semester);
      if (category !== "All") params.set("category", category);
      if (bookmarkedOnly) params.set("bookmarked", "true");
      if (mineOnly) params.set("mine", "true");

      const res = await fetch(`/api/notes?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to load notes");
      }
      setNotes(json.notes ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notes.");
    } finally {
      setLoading(false);
    }
  }, [query, subject, semester, category, bookmarkedOnly, mineOnly]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchNotes();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchNotes]);

  const handleLike = async (noteId: string) => {
    if (!user) {
      router.push("/login?redirect=/notes");
      return;
    }
    const res = await fetch(`/api/notes/${noteId}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId
            ? { ...n, isLiked: data.liked, likesCount: data.likesCount }
            : n
        )
      );
    }
  };

  const handleBookmark = async (noteId: string) => {
    if (!user) {
      router.push("/login?redirect=/notes");
      return;
    }
    const res = await fetch(`/api/notes/${noteId}/bookmark`, {
      method: "POST",
    });
    if (res.ok) {
      const data = await res.json();
      setNotes((prev) =>
        prev
          .map((n) =>
            n.id === noteId ? { ...n, isBookmarked: data.bookmarked } : n
          )
          .filter((n) => !(bookmarkedOnly && n.id === noteId && !data.bookmarked))
      );
    }
  };

  const handleDownload = async (note: NoteDTO) => {
    const res = await fetch(`/api/notes/${note.id}/download`, {
      method: "POST",
    });
    if (res.ok) {
      const data = await res.json();
      setNotes((prev) =>
        prev.map((n) =>
          n.id === note.id ? { ...n, downloads: data.downloads } : n
        )
      );
      window.open(data.fileUrl || note.fileUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleDelete = async (noteId: string) => {
    const res = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    setReportStatus("");
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "note",
        targetId: reportTarget.id,
        reason: reportReason,
        details: reportDetails,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setReportStatus(json.error || "Could not submit report.");
      return;
    }
    setReportTarget(null);
    setReportDetails("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Notes Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse, bookmark, and download peer-shared PDF study materials.
          </p>
        </div>
        <Button asChild>
          <Link href="/notes/upload">
            <Upload className="h-4 w-4" />
            Upload PDF Notes
          </Link>
        </Button>
      </div>

      {/* Filters Bar */}
      <Card className="mt-6">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search notes by title, topic, or subject..."
              className="pl-10"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <Input
            placeholder="Filter by subject (e.g. DBMS)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <Select value={semester} onValueChange={setSemester}>
            <SelectTrigger>
              <SelectValue placeholder="Semester" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Semesters</SelectItem>
              {SEMESTERS.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  Semester {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              {NOTE_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {user && (
            <div className="flex flex-wrap items-center gap-2 pt-1 lg:col-span-5">
              <Button
                type="button"
                size="sm"
                variant={bookmarkedOnly ? "default" : "outline"}
                onClick={() => setBookmarkedOnly((prev) => !prev)}
              >
                <Bookmark className="h-3.5 w-3.5" />
                Bookmarked Only
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mineOnly ? "default" : "outline"}
                onClick={() => setMineOnly((prev) => !prev)}
              >
                <FileText className="h-3.5 w-3.5" />
                My Uploads
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          Loading notes...
        </div>
      ) : error ? (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : notes.length === 0 ? (
        <Card className="mt-8 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <BookOpen className="h-10 w-10 text-indigo-400" />
            <h3 className="mt-4 text-lg font-semibold">No matching notes found</h3>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Try adjusting your filters or upload a new PDF note to help your
              classmates.
            </p>
            <Button className="mt-5" asChild>
              <Link href="/notes/upload">Upload Notes</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => {
            const canDelete =
              user && (user.id === note.uploader.id || user.role === "admin");

            return (
              <Card
                key={note.id}
                className="flex flex-col justify-between transition-all hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-700"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="default">{note.category}</Badge>
                    <Badge variant="neutral">Sem {note.semester}</Badge>
                  </div>
                  <CardTitle className="mt-2 line-clamp-2 text-base">
                    {note.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {note.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 pb-4">
                  <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-900/70 dark:text-slate-300">
                    <p className="font-medium text-indigo-700 dark:text-indigo-300">
                      {note.subject}
                    </p>
                    <p className="mt-0.5 truncate text-slate-500 dark:text-slate-400">
                      {note.fileName} • {formatBytes(note.fileSize)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <Link
                      href={`/profile/${note.uploader.id}`}
                      className="font-medium text-slate-700 hover:text-indigo-600 hover:underline dark:text-slate-300 dark:hover:text-indigo-400"
                    >
                      {note.uploader.name}
                    </Link>
                    <span>{formatRelativeTime(note.createdAt)}</span>
                  </div>
                </CardContent>

                <CardFooter className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleLike(note.id)}
                      aria-label="Like note"
                      className={
                        note.isLiked ? "text-rose-600 dark:text-rose-400" : ""
                      }
                    >
                      <Heart
                        className={`h-4 w-4 ${note.isLiked ? "fill-current" : ""}`}
                      />
                      {note.likesCount}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleBookmark(note.id)}
                      aria-label="Bookmark note"
                      className={
                        note.isBookmarked
                          ? "text-indigo-600 dark:text-indigo-400"
                          : ""
                      }
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          note.isBookmarked ? "fill-current" : ""
                        }`}
                      />
                    </Button>
                    {user && (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Report note"
                        onClick={() => {
                          setReportTarget(note);
                          setReportStatus("");
                        }}
                      >
                        <Flag className="h-3.5 w-3.5 text-slate-400" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Delete note"
                        onClick={() => handleDelete(note.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                      </Button>
                    )}
                  </div>

                  <Button size="sm" onClick={() => handleDownload(note)}>
                    <Download className="h-3.5 w-3.5" />
                    Download ({note.downloads})
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Report Dialog */}
      <Dialog
        open={Boolean(reportTarget)}
        onOpenChange={(open) => !open && setReportTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Note</DialogTitle>
            <DialogDescription>
              Flag inappropriate, spam, or copyrighted material for admin review.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReportSubmit} className="space-y-4">
            {reportStatus && (
              <p className="text-sm text-rose-600 dark:text-rose-400">
                {reportStatus}
              </p>
            )}
            <div className="space-y-2">
              <Label>Reason</Label>
              <Select value={reportReason} onValueChange={setReportReason}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_REASONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Additional Details</Label>
              <Textarea
                placeholder="Explain why this content should be reviewed..."
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setReportTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive">
                Submit Report
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function NotesPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-24 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
            Loading Notes Library...
          </div>
        }
      >
        <NotesLibraryContent />
      </Suspense>
    </AppShell>
  );
}
