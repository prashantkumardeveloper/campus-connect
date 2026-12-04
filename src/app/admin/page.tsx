"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Edit3,
  Flag,
  Loader2,
  MessageSquare,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type {
  EventDTO,
  NoteDTO,
  PostDTO,
  PublicUser,
  ReportDTO,
} from "@/types";
import { EVENT_CATEGORIES } from "@/utils/constants";

interface AdminOverviewData {
  metrics: {
    totalStudents: number;
    totalAdmins: number;
    totalNotes: number;
    totalEvents: number;
    totalEventRegistrations: number;
    totalPosts: number;
    pendingReports: number;
  };
  users: PublicUser[];
  notes: NoteDTO[];
  events: EventDTO[];
  posts: PostDTO[];
  reports: ReportDTO[];
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Event modal
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventDTO | null>(null);
  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    category: EVENT_CATEGORIES[0] as string,
    date: "",
    time: "10:00 AM - 04:00 PM",
    venue: "",
    organizerName: "",
    organizerEmail: "",
    maxParticipants: "200",
    imageUrl: "/images/event-workshop.svg",
    isFeatured: false,
  });
  const [savingEvent, setSavingEvent] = useState(false);
  const [eventError, setEventError] = useState("");

  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to load admin overview.");
      }
      setData(json);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !user || user.role !== "admin") return;
    let active = true;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Failed to load admin overview.");
        }
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load admin dashboard."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const accessDenied = !authLoading && Boolean(user) && user?.role !== "admin";
  const effectiveLoading =
    authLoading || (user?.role === "admin" && loading && !data && !error);
  const effectiveError = accessDenied
    ? "Admin privileges are required to access this page."
    : error;

  const handleToggleUserSuspend = async (target: PublicUser) => {
    const res = await fetch(`/api/admin/users/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isSuspended: !target.isSuspended }),
    });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleToggleNoteApproval = async (note: NoteDTO) => {
    const res = await fetch(`/api/admin/notes/${note.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved: !note.isApproved }),
    });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    const res = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const openCreateEvent = () => {
    setEditingEvent(null);
    setEventForm({
      title: "",
      description: "",
      category: EVENT_CATEGORIES[0],
      date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      time: "10:00 AM - 04:00 PM",
      venue: "",
      organizerName: "CampusConnect Student Council",
      organizerEmail: "events@campusconnect.edu",
      maxParticipants: "200",
      imageUrl: "/images/event-workshop.svg",
      isFeatured: false,
    });
    setEventError("");
    setEventDialogOpen(true);
  };

  const openEditEvent = (event: EventDTO) => {
    setEditingEvent(event);
    setEventForm({
      title: event.title,
      description: event.description,
      category: event.category,
      date: event.date.slice(0, 10),
      time: event.time,
      venue: event.venue,
      organizerName: event.organizerName,
      organizerEmail: event.organizerEmail || "",
      maxParticipants: String(event.maxParticipants),
      imageUrl: event.imageUrl || "",
      isFeatured: event.isFeatured,
    });
    setEventError("");
    setEventDialogOpen(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEvent(true);
    setEventError("");

    try {
      const url = editingEvent
        ? `/api/events/${editingEvent.id}`
        : "/api/events";
      const method = editingEvent ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...eventForm,
          maxParticipants: Number(eventForm.maxParticipants),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setEventError(json.error || "Could not save event.");
        return;
      }

      setEventDialogOpen(false);
      await fetchOverview();
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    const res = await fetch(`/api/events/${eventId}`, { method: "DELETE" });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleTogglePinPost = async (post: PostDTO) => {
    const res = await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPinned: !post.isPinned }),
    });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleDeletePost = async (postId: string) => {
    const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    if (res.ok) {
      await fetchOverview();
    }
  };

  const handleResolveReport = async (
    reportId: string,
    status: "resolved" | "dismissed",
    removeTarget = false
  ) => {
    const res = await fetch(`/api/admin/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        removeTarget,
        resolutionNote: removeTarget
          ? "Removed content per moderation guidelines."
          : `Marked as ${status} by admin.`,
      }),
    });
    if (res.ok) {
      await fetchOverview();
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="violet">
                <ShieldCheck className="h-3.5 w-3.5" />
                Role-Protected Admin Console
              </Badge>
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Manage students, notes, campus events, discussions, and moderation
              reports.
            </p>
          </div>

          {user?.role === "admin" && (
            <Button onClick={openCreateEvent}>
              <Plus className="h-4 w-4" />
              Create Event
            </Button>
          )}
        </div>

        {effectiveLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
            Loading admin metrics...
          </div>
        ) : effectiveError ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{effectiveError}</span>
          </div>
        ) : data ? (
          <>
            {/* Metrics Cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {[
                { label: "Students", value: data.metrics.totalStudents, icon: Users },
                { label: "Notes", value: data.metrics.totalNotes, icon: BookOpen },
                { label: "Events", value: data.metrics.totalEvents, icon: Calendar },
                {
                  label: "Registrations",
                  value: data.metrics.totalEventRegistrations,
                  icon: CheckCircle2,
                },
                {
                  label: "Posts",
                  value: data.metrics.totalPosts,
                  icon: MessageSquare,
                },
                {
                  label: "Pending Reports",
                  value: data.metrics.pendingReports,
                  icon: Flag,
                },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <Card key={m.label}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                        <span className="text-xs font-medium">{m.label}</span>
                        <Icon className="h-4 w-4 text-indigo-500" />
                      </div>
                      <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                        {m.value}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Management Tabs */}
            <Tabs defaultValue="reports" className="mt-8">
              <TabsList className="flex flex-wrap h-auto gap-1">
                <TabsTrigger value="reports">
                  Reports ({data.metrics.pendingReports} pending)
                </TabsTrigger>
                <TabsTrigger value="students">
                  Students ({data.users.length})
                </TabsTrigger>
                <TabsTrigger value="notes">
                  Notes ({data.notes.length})
                </TabsTrigger>
                <TabsTrigger value="events">
                  Events ({data.events.length})
                </TabsTrigger>
                <TabsTrigger value="posts">
                  Posts ({data.posts.length})
                </TabsTrigger>
              </TabsList>

              {/* Reports Tab */}
              <TabsContent value="reports">
                <Card>
                  <CardHeader>
                    <CardTitle>Moderation Queue</CardTitle>
                    <CardDescription>
                      Review flagged posts, comments, and notes submitted by
                      students.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.reports.length === 0 ? (
                      <p className="py-8 text-center text-sm text-slate-500">
                        No reports in queue.
                      </p>
                    ) : (
                      data.reports.map((rep) => (
                        <div
                          key={rep.id}
                          className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant={
                                  rep.status === "pending"
                                    ? "warning"
                                    : rep.status === "resolved"
                                    ? "success"
                                    : "neutral"
                                }
                              >
                                {rep.status}
                              </Badge>
                              <Badge variant="default">{rep.targetType}</Badge>
                              <span className="text-xs font-semibold">
                                {rep.reason}
                              </span>
                            </div>
                            {rep.targetPreview && (
                              <p className="text-sm font-medium text-slate-900 dark:text-white">
                                Target: {rep.targetPreview}
                              </p>
                            )}
                            {rep.details && (
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                {rep.details}
                              </p>
                            )}
                            <p className="text-xs text-slate-400">
                              Reported by {rep.reporter.name} ({rep.reporter.email})
                            </p>
                          </div>

                          {rep.status === "pending" && (
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleResolveReport(rep.id, "dismissed", false)
                                }
                              >
                                Dismiss
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  handleResolveReport(rep.id, "resolved", true)
                                }
                              >
                                Remove Target &amp; Resolve
                              </Button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Students Tab */}
              <TabsContent value="students">
                <Card>
                  <CardHeader>
                    <CardTitle>Registered Accounts</CardTitle>
                    <CardDescription>
                      Manage student access and account suspension status.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.users.map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm">{u.name}</p>
                            <Badge
                              variant={
                                u.role === "admin" ? "violet" : "neutral"
                              }
                            >
                              {u.role}
                            </Badge>
                            {u.isSuspended && (
                              <Badge variant="destructive">Suspended</Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {u.email} • {u.department} • Sem {u.semester}
                          </p>
                        </div>

                        {u.id !== user?.id && (
                          <Button
                            size="sm"
                            variant={u.isSuspended ? "default" : "outline"}
                            onClick={() => handleToggleUserSuspend(u)}
                          >
                            {u.isSuspended ? "Unsuspend" : "Suspend"}
                          </Button>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notes Tab */}
              <TabsContent value="notes">
                <Card>
                  <CardHeader>
                    <CardTitle>Notes Moderation</CardTitle>
                    <CardDescription>
                      Approve, hide, or delete uploaded PDF notes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.notes.map((n) => (
                      <div
                        key={n.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={n.isApproved ? "success" : "warning"}
                            >
                              {n.isApproved ? "Approved" : "Hidden"}
                            </Badge>
                            <Badge variant="neutral">{n.category}</Badge>
                          </div>
                          <p className="mt-1 text-sm font-semibold">{n.title}</p>
                          <p className="text-xs text-slate-500">
                            {n.subject} • Uploaded by {n.uploader.name} •{" "}
                            {n.downloads} downloads
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleNoteApproval(n)}
                          >
                            {n.isApproved ? "Hide" : "Approve"}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteNote(n.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Events Tab */}
              <TabsContent value="events">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Manage Campus Events</CardTitle>
                      <CardDescription>
                        Create, edit, and delete university events.
                      </CardDescription>
                    </div>
                    <Button size="sm" onClick={openCreateEvent}>
                      <Plus className="h-4 w-4" />
                      Add Event
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge variant="violet">{ev.category}</Badge>
                            {ev.isFeatured && (
                              <Badge variant="default">Featured</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-sm font-semibold">
                            {ev.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(ev.date).toLocaleDateString()} •{" "}
                            {ev.venue} • {ev.registrationsCount}/
                            {ev.maxParticipants} registered
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditEvent(ev)}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteEvent(ev.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Posts Tab */}
              <TabsContent value="posts">
                <Card>
                  <CardHeader>
                    <CardTitle>Community Posts</CardTitle>
                    <CardDescription>
                      Pin announcements or remove inappropriate discussions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.posts.map((post) => (
                      <div
                        key={post.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge variant="neutral">{post.subject}</Badge>
                            {post.isPinned && (
                              <Badge variant="default">Pinned</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-sm font-semibold">
                            {post.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            By {post.author.name} • {post.likesCount} likes •{" "}
                            {post.commentsCount} comments
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTogglePinPost(post)}
                          >
                            {post.isPinned ? "Unpin" : "Pin"}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeletePost(post.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        ) : null}

        {/* Create / Edit Event Dialog */}
        <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>
                {editingEvent ? "Edit Event" : "Create Campus Event"}
              </DialogTitle>
              <DialogDescription>
                Published events appear immediately in the student Events hub.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              {eventError && (
                <p className="text-sm text-rose-600">{eventError}</p>
              )}

              <div className="space-y-2">
                <Label>Event Title</Label>
                <Input
                  value={eventForm.title}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  rows={3}
                  value={eventForm.description}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, description: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={eventForm.category}
                    onValueChange={(v) =>
                      setEventForm({ ...eventForm, category: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={eventForm.date}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, date: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    value={eventForm.time}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, time: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Venue</Label>
                  <Input
                    value={eventForm.venue}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, venue: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Participants</Label>
                  <Input
                    type="number"
                    min={1}
                    value={eventForm.maxParticipants}
                    onChange={(e) =>
                      setEventForm({
                        ...eventForm,
                        maxParticipants: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Organizer Name</Label>
                  <Input
                    value={eventForm.organizerName}
                    onChange={(e) =>
                      setEventForm({
                        ...eventForm,
                        organizerName: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Banner Image URL</Label>
                  <Input
                    value={eventForm.imageUrl}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, imageUrl: e.target.value })
                    }
                  />
                </div>
              </div>

              <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-800">
                <span>Feature this event at top of feed</span>
                <Switch
                  checked={eventForm.isFeatured}
                  onCheckedChange={(checked) =>
                    setEventForm({ ...eventForm, isFeatured: checked })
                  }
                />
              </label>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEventDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEvent}>
                  {savingEvent ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingEvent ? (
                    "Update Event"
                  ) : (
                    "Create Event"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
