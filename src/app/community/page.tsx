"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Edit3,
  Flag,
  Heart,
  Loader2,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/layout/app-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { formatRelativeTime, getInitials } from "@/lib/utils";
import type { CommentDTO, PostDTO } from "@/types";
import { COMMUNITY_SUBJECTS, REPORT_REASONS } from "@/utils/constants";

export default function CommunityPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");

  // Create / Edit modal state
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostDTO | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subject, setSubject] = useState<string>(COMMUNITY_SUBJECTS[0]);
  const [tagsText, setTagsText] = useState("");
  const [savingPost, setSavingPost] = useState(false);
  const [composerError, setComposerError] = useState("");

  // Comments modal / expanded view
  const [activePost, setActivePost] = useState<PostDTO | null>(null);
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  // Report modal
  const [reportTarget, setReportTarget] = useState<{
    type: "post" | "comment";
    id: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0]);
  const [reportDetails, setReportDetails] = useState("");
  const [reportError, setReportError] = useState("");

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (subjectFilter !== "All") params.set("subject", subjectFilter);

      const res = await fetch(`/api/posts?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load posts");
      setPosts(json.posts ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load posts.");
    } finally {
      setLoading(false);
    }
  }, [query, subjectFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchPosts();
    }, 180);
    return () => clearTimeout(t);
  }, [fetchPosts]);

  const openCreateModal = () => {
    if (!user) {
      router.push("/login?redirect=/community");
      return;
    }
    setEditingPost(null);
    setTitle("");
    setContent("");
    setSubject(COMMUNITY_SUBJECTS[0]);
    setTagsText("");
    setComposerError("");
    setComposerOpen(true);
  };

  const openEditModal = (post: PostDTO) => {
    setEditingPost(post);
    setTitle(post.title);
    setContent(post.content);
    setSubject(post.subject);
    setTagsText(post.tags.join(", "));
    setComposerError("");
    setComposerOpen(true);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPost(true);
    setComposerError("");
    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const url = editingPost ? `/api/posts/${editingPost.id}` : "/api/posts";
      const method = editingPost ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, subject, tags }),
      });
      const json = await res.json();
      if (!res.ok) {
        setComposerError(json.error || "Failed to save post.");
        return;
      }

      if (editingPost) {
        setPosts((prev) =>
          prev.map((p) => (p.id === json.post.id ? json.post : p))
        );
      } else {
        setPosts((prev) => [json.post, ...prev]);
      }
      setComposerOpen(false);
    } finally {
      setSavingPost(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      if (activePost?.id === postId) setActivePost(null);
    }
  };

  const handleLikePost = async (postId: string) => {
    if (!user) {
      router.push("/login?redirect=/community");
      return;
    }
    const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, isLiked: data.liked, likesCount: data.likesCount }
            : p
        )
      );
    }
  };

  const openComments = async (post: PostDTO) => {
    setActivePost(post);
    setLoadingComments(true);
    setCommentText("");
    try {
      const res = await fetch(`/api/posts/${post.id}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok) {
        setComments(json.comments ?? []);
      }
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !commentText.trim()) return;
    if (!user) {
      router.push("/login?redirect=/community");
      return;
    }

    setSendingComment(true);
    try {
      const res = await fetch(`/api/posts/${activePost.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText.trim() }),
      });
      const json = await res.json();
      if (res.ok) {
        setComments((prev) => [...prev, json.comment]);
        setCommentText("");
        setPosts((prev) =>
          prev.map((p) =>
            p.id === activePost.id
              ? { ...p, commentsCount: p.commentsCount + 1 }
              : p
          )
        );
      }
    } finally {
      setSendingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!activePost) return;
    const res = await fetch(
      `/api/posts/${activePost.id}/comments/${commentId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === activePost.id
            ? { ...p, commentsCount: Math.max(0, p.commentsCount - 1) }
            : p
        )
      );
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    setReportError("");
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: reportTarget.type,
        targetId: reportTarget.id,
        reason: reportReason,
        details: reportDetails,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setReportError(json.error || "Could not submit report.");
      return;
    }
    setReportTarget(null);
    setReportDetails("");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Student Community
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Subject-based discussions, study circles, and peer collaboration.
            </p>
          </div>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            New Discussion
          </Button>
        </div>

        {/* Search & Subject Filter */}
        <Card className="mt-6">
          <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search posts by title, content, or tags..."
                className="pl-10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <Select value={subjectFilter} onValueChange={setSubjectFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Subjects</SelectItem>
                {COMMUNITY_SUBJECTS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
            Loading discussions...
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : posts.length === 0 ? (
          <Card className="mt-8 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <MessageSquare className="h-10 w-10 text-indigo-400" />
              <h3 className="mt-4 text-lg font-semibold">No posts yet</h3>
              <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                Start a conversation with fellow students about coursework or
                campus life.
              </p>
              <Button className="mt-5" onClick={openCreateModal}>
                Create First Post
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-6 space-y-4">
            {posts.map((post) => {
              const canEdit =
                user && (user.id === post.author.id || user.role === "admin");

              return (
                <Card
                  key={post.id}
                  className="transition-all hover:border-indigo-300 dark:hover:border-indigo-800"
                >
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Link href={`/profile/${post.author.id}`}>
                          <Avatar className="h-10 w-10">
                            <AvatarImage
                              src={post.author.avatar}
                              alt={post.author.name}
                            />
                            <AvatarFallback>
                              {getInitials(post.author.name)}
                            </AvatarFallback>
                          </Avatar>
                        </Link>
                        <div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/profile/${post.author.id}`}
                              className="text-sm font-semibold text-slate-900 hover:text-indigo-600 hover:underline dark:text-white dark:hover:text-indigo-400"
                            >
                              {post.author.name}
                            </Link>
                            {post.author.role === "admin" && (
                              <Badge variant="violet">Admin</Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {post.author.course} • Sem {post.author.semester} •{" "}
                            {formatRelativeTime(post.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {post.isPinned && (
                          <Badge variant="default">
                            <Pin className="h-3 w-3" />
                            Pinned
                          </Badge>
                        )}
                        <Badge variant="neutral">{post.subject}</Badge>
                      </div>
                    </div>

                    <CardTitle className="mt-3 text-lg">{post.title}</CardTitle>
                    <CardDescription className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {post.content}
                    </CardDescription>
                  </CardHeader>

                  {post.tags.length > 0 && (
                    <CardContent className="flex flex-wrap gap-1.5 pb-3 pt-0">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </CardContent>
                  )}

                  <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleLikePost(post.id)}
                        className={
                          post.isLiked ? "text-rose-600 dark:text-rose-400" : ""
                        }
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            post.isLiked ? "fill-current" : ""
                          }`}
                        />
                        {post.likesCount}
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openComments(post)}
                      >
                        <MessageSquare className="h-4 w-4" />
                        {post.commentsCount} Comments
                      </Button>
                    </div>

                    <div className="flex items-center gap-1">
                      {user && (
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Report post"
                          onClick={() => {
                            setReportTarget({ type: "post", id: post.id });
                            setReportError("");
                          }}
                        >
                          <Flag className="h-3.5 w-3.5 text-slate-400" />
                        </Button>
                      )}
                      {canEdit && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Edit post"
                            onClick={() => openEditModal(post)}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Delete post"
                            onClick={() => handleDeletePost(post.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                          </Button>
                        </>
                      )}
                    </div>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}

        {/* Create / Edit Post Dialog */}
        <Dialog open={composerOpen} onOpenChange={setComposerOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingPost ? "Edit Discussion Post" : "Create Discussion Post"}
              </DialogTitle>
              <DialogDescription>
                Share questions, study tips, or collaboration invites with your
                campus.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSavePost} className="space-y-4">
              {composerError && (
                <p className="text-sm text-rose-600 dark:text-rose-400">
                  {composerError}
                </p>
              )}
              <div className="space-y-2">
                <Label htmlFor="post-title">Title</Label>
                <Input
                  id="post-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Looking for OS Lab Partner"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMUNITY_SUBJECTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="post-content">Content</Label>
                <Textarea
                  id="post-content"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your discussion details..."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="post-tags">Tags (comma separated)</Label>
                <Input
                  id="post-tags"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="dsa, study-group, midterms"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setComposerOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingPost}>
                  {savingPost ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingPost ? (
                    "Save Changes"
                  ) : (
                    "Publish Post"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Comments Dialog */}
        <Dialog
          open={Boolean(activePost)}
          onOpenChange={(open) => !open && setActivePost(null)}
        >
          <DialogContent className="max-w-2xl">
            {activePost && (
              <>
                <DialogHeader>
                  <DialogTitle>{activePost.title}</DialogTitle>
                  <DialogDescription>
                    Discussion thread • {activePost.subject}
                  </DialogDescription>
                </DialogHeader>

                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {loadingComments ? (
                    <div className="flex items-center justify-center py-8 text-xs text-slate-500">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading comments...
                    </div>
                  ) : comments.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      No comments yet. Start the conversation!
                    </p>
                  ) : (
                    comments.map((comment) => {
                      const canDelComment =
                        user &&
                        (user.id === comment.author.id ||
                          user.id === activePost.author.id ||
                          user.role === "admin");

                      return (
                        <div
                          key={comment.id}
                          className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Link
                              href={`/profile/${comment.author.id}`}
                              className="text-xs font-semibold text-slate-900 hover:underline dark:text-white"
                            >
                              {comment.author.name}
                            </Link>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-slate-400">
                                {formatRelativeTime(comment.createdAt)}
                              </span>
                              {user && (
                                <button
                                  type="button"
                                  aria-label="Report comment"
                                  onClick={() =>
                                    setReportTarget({
                                      type: "comment",
                                      id: comment.id,
                                    })
                                  }
                                  className="text-slate-400 hover:text-amber-500 cursor-pointer"
                                >
                                  <Flag className="h-3 w-3" />
                                </button>
                              )}
                              {canDelComment && (
                                <button
                                  type="button"
                                  aria-label="Delete comment"
                                  onClick={() =>
                                    handleDeleteComment(comment.id)
                                  }
                                  className="text-slate-400 hover:text-rose-500 cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                            {comment.content}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                  <Input
                    placeholder={
                      user
                        ? "Write a helpful reply..."
                        : "Sign in to reply to this thread"
                    }
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    disabled={!user || sendingComment}
                  />
                  <Button
                    type="submit"
                    disabled={!user || !commentText.trim() || sendingComment}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Report Dialog */}
        <Dialog
          open={Boolean(reportTarget)}
          onOpenChange={(open) => !open && setReportTarget(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Report Content</DialogTitle>
              <DialogDescription>
                Reports are reviewed by CampusConnect administrators.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitReport} className="space-y-4">
              {reportError && (
                <p className="text-sm text-rose-600">{reportError}</p>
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
                <Label>Details</Label>
                <Textarea
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Provide context for moderators..."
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
    </AppShell>
  );
}
