"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Save,
  User as UserIcon,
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
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { getInitials } from "@/lib/utils";
import type { PublicUser } from "@/types";
import { COURSES, DEPARTMENTS, SEMESTERS } from "@/utils/constants";

const AVATAR_PRESETS = [
  "",
  "https://api.dicebear.com/9.x/initials/svg?seed=Campus1&backgroundColor=4f46e5",
  "https://api.dicebear.com/9.x/avataaars/svg?seed=Aarav",
  "https://api.dicebear.com/9.x/avataaars/svg?seed=Maya",
  "https://api.dicebear.com/9.x/avataaars/svg?seed=Rohan",
];

function ProfileEditor({
  user,
  onUpdated,
}: {
  user: PublicUser;
  onUpdated: (updated: PublicUser) => void;
}) {
  const [form, setForm] = useState({
    name: user.name || "",
    bio: user.bio || "",
    avatar: user.avatar || "",
    college: user.college || "",
    department: user.department || DEPARTMENTS[0],
    course: user.course || COURSES[0],
    semester: String(user.semester || 4),
    enrollmentId: user.enrollmentId || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          semester: Number(form.semester),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to update profile.");
        return;
      }
      onUpdated(json.user);
      setSuccess("Profile updated successfully.");
    } catch {
      setError("Network error while updating profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12">
      {/* Profile Preview Card */}
      <Card className="lg:col-span-4">
        <CardContent className="flex flex-col items-center p-6 text-center">
          <Avatar className="h-24 w-24">
            <AvatarImage src={form.avatar} alt={form.name} />
            <AvatarFallback className="text-xl">
              {getInitials(form.name || user.name)}
            </AvatarFallback>
          </Avatar>
          <h2 className="mt-4 text-lg font-bold">{form.name}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {user.email}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            <Badge variant={user.role === "admin" ? "violet" : "default"}>
              {user.role === "admin" ? "Admin" : "Student"}
            </Badge>
            <Badge variant="neutral">
              {form.course} • Sem {form.semester}
            </Badge>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {form.bio || "No bio added yet."}
          </p>
          <div className="mt-5 w-full rounded-xl bg-slate-50 p-3 text-left text-xs dark:bg-slate-900">
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              {form.college}
            </p>
            <p className="mt-0.5 text-slate-500">{form.department}</p>
            {form.enrollmentId && (
              <p className="mt-1 text-indigo-600 dark:text-indigo-400">
                ID: {form.enrollmentId}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Form */}
      <Card className="lg:col-span-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            Edit Academic Details
          </CardTitle>
          <CardDescription>
            Updates are visible across your uploaded notes and community posts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prof-name">Full Name</Label>
                <Input
                  id="prof-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prof-enroll">Enrollment ID</Label>
                <Input
                  id="prof-enroll"
                  value={form.enrollmentId}
                  onChange={(e) =>
                    setForm({ ...form, enrollmentId: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prof-bio">Bio</Label>
              <Textarea
                id="prof-bio"
                rows={3}
                placeholder="Share your academic interests, clubs, or projects..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prof-avatar">Avatar URL (HTTPS)</Label>
              <Input
                id="prof-avatar"
                placeholder="https://..."
                value={form.avatar}
                onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              />
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-slate-500">Presets:</span>
                {AVATAR_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setForm({ ...form, avatar: preset })}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {idx === 0 ? "Initials" : `Avatar ${idx}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prof-college">College / University</Label>
              <Input
                id="prof-college"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Course</Label>
                <Select
                  value={form.course}
                  onValueChange={(v) => setForm({ ...form, course: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COURSES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Semester</Label>
                <Select
                  value={form.semester}
                  onValueChange={(v) => setForm({ ...form, semester: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SEMESTERS.map((s) => (
                      <SelectItem key={s} value={String(s)}>
                        Semester {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Department</Label>
                <Select
                  value={form.department}
                  onValueChange={(v) => setForm({ ...form, department: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Profile
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  const { user, setUser, loading } = useAuth();

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Student Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your academic identity, avatar, and campus information.
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
            Loading profile...
          </div>
        ) : user ? (
          <ProfileEditor key={user.id} user={user} onUpdated={setUser} />
        ) : null}
      </div>
    </AppShell>
  );
}
