"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Search,
  UserCheck,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { EventDTO } from "@/types";
import { EVENT_CATEGORIES } from "@/utils/constants";

export default function EventsPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [events, setEvents] = useState<EventDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"upcoming" | "all" | "registered">("upcoming");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<EventDTO | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState("");

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (category !== "All") params.set("category", category);
      if (tab === "upcoming") params.set("upcoming", "true");
      if (tab === "registered") params.set("registered", "true");

      const res = await fetch(`/api/events?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to load events.");
      }
      setEvents(json.events ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events.");
    } finally {
      setLoading(false);
    }
  }, [query, category, tab]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchEvents();
    }, 180);
    return () => clearTimeout(t);
  }, [fetchEvents]);

  const handleToggleRegistration = async (event: EventDTO) => {
    if (!user) {
      router.push("/login?redirect=/events");
      return;
    }

    setActionId(event.id);
    setBannerMsg("");
    try {
      const method = event.isRegistered ? "DELETE" : "POST";
      const res = await fetch(`/api/events/${event.id}/register`, { method });
      const json = await res.json();
      if (!res.ok) {
        setBannerMsg(json.error || "Registration update failed.");
        return;
      }

      setEvents((prev) =>
        prev
          .map((e) =>
            e.id === event.id
              ? {
                  ...e,
                  isRegistered: json.registered,
                  registrationsCount: json.registrationsCount,
                }
              : e
          )
          .filter((e) => !(tab === "registered" && e.id === event.id && !json.registered))
      );

      if (selectedEvent?.id === event.id) {
        setSelectedEvent((prev) =>
          prev
            ? {
                ...prev,
                isRegistered: json.registered,
                registrationsCount: json.registrationsCount,
              }
            : null
        );
      }
    } finally {
      setActionId(null);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Campus Events
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Discover hackathons, workshops, seminars, and career fairs across
              your university.
            </p>
          </div>

          <Tabs
            value={tab}
            onValueChange={(v) => setTab(v as "upcoming" | "all" | "registered")}
          >
            <TabsList>
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="all">All Events</TabsTrigger>
              {user && <TabsTrigger value="registered">My Registered</TabsTrigger>}
            </TabsList>
          </Tabs>
        </div>

        {/* Search & Filter */}
        <Card className="mt-6">
          <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search events by title, venue, or organizer..."
                className="pl-10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Categories</SelectItem>
                {EVENT_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {bannerMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{bannerMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
            Loading events...
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : events.length === 0 ? (
          <Card className="mt-8 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Calendar className="h-10 w-10 text-indigo-400" />
              <h3 className="mt-4 text-lg font-semibold">No events found</h3>
              <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                Try switching tabs or clearing your category filter.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {events.map((event) => {
              const isFull = event.registrationsCount >= event.maxParticipants;
              return (
                <Card
                  key={event.id}
                  className="overflow-hidden transition-all hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-700"
                >
                  {event.imageUrl && (
                    <div className="relative h-44 w-full overflow-hidden bg-indigo-950">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="violet">{event.category}</Badge>
                        {event.isFeatured && (
                          <Badge variant="default">Featured</Badge>
                        )}
                      </div>
                      {event.isRegistered ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" />
                          Registered
                        </Badge>
                      ) : isFull ? (
                        <Badge variant="destructive">Full</Badge>
                      ) : null}
                    </div>
                    <CardTitle className="mt-2 text-xl">{event.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {event.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-indigo-500" />
                      <span>
                        {new Date(event.date).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-indigo-500" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-indigo-500" />
                      <span>{event.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-indigo-500" />
                      <span>
                        Organizer: <strong>{event.organizerName}</strong> •{" "}
                        {event.registrationsCount}/{event.maxParticipants} spots
                        filled
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedEvent(event)}
                    >
                      View Details
                    </Button>

                    <Button
                      size="sm"
                      variant={event.isRegistered ? "secondary" : "default"}
                      disabled={
                        actionId === event.id || (!event.isRegistered && isFull)
                      }
                      onClick={() => handleToggleRegistration(event)}
                    >
                      {actionId === event.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : event.isRegistered ? (
                        "Cancel Registration"
                      ) : isFull ? (
                        "Event Full"
                      ) : (
                        <>
                          <UserCheck className="h-4 w-4" />
                          Register Now
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}

        {/* Event Details Dialog */}
        <Dialog
          open={Boolean(selectedEvent)}
          onOpenChange={(open) => !open && setSelectedEvent(null)}
        >
          <DialogContent className="max-w-2xl">
            {selectedEvent && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="violet">{selectedEvent.category}</Badge>
                    {selectedEvent.isRegistered && (
                      <Badge variant="success">Registered</Badge>
                    )}
                  </div>
                  <DialogTitle className="mt-2 text-2xl">
                    {selectedEvent.title}
                  </DialogTitle>
                  <DialogDescription>
                    Organized by {selectedEvent.organizerName}
                    {selectedEvent.organizerEmail
                      ? ` (${selectedEvent.organizerEmail})`
                      : ""}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
                  <p className="leading-relaxed">{selectedEvent.description}</p>
                  <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900">
                    <div>
                      <strong>Date:</strong>{" "}
                      {new Date(selectedEvent.date).toLocaleDateString()}
                    </div>
                    <div>
                      <strong>Time:</strong> {selectedEvent.time}
                    </div>
                    <div>
                      <strong>Venue:</strong> {selectedEvent.venue}
                    </div>
                    <div>
                      <strong>Capacity:</strong>{" "}
                      {selectedEvent.registrationsCount} /{" "}
                      {selectedEvent.maxParticipants} registered
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setSelectedEvent(null)}
                    >
                      Close
                    </Button>
                    <Button
                      variant={
                        selectedEvent.isRegistered ? "destructive" : "default"
                      }
                      disabled={actionId === selectedEvent.id}
                      onClick={() => handleToggleRegistration(selectedEvent)}
                    >
                      {selectedEvent.isRegistered
                        ? "Cancel Registration"
                        : "Confirm Registration"}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
