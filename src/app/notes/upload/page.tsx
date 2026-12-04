"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  UploadCloud,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/layout/app-shell";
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
import { formatBytes } from "@/lib/utils";
import {
  DEPARTMENTS,
  MAX_PDF_SIZE_BYTES,
  NOTE_CATEGORIES,
  SEMESTERS,
} from "@/utils/constants";

export default function UploadNotesPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [semesterOverride, setSemesterOverride] = useState<string | null>(null);
  const [departmentOverride, setDepartmentOverride] = useState<string | null>(
    null
  );
  const [category, setCategory] = useState<string>(NOTE_CATEGORIES[0]);

  const semester = semesterOverride ?? (user?.semester ? String(user.semester) : "4");
  const department = departmentOverride ?? (user?.department || DEPARTMENTS[0]);

  const [cloudinaryConfigured, setCloudinaryConfigured] = useState<
    boolean | null
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setCloudinaryConfigured(Boolean(data?.services?.cloudinary?.configured));
      })
      .catch(() => setCloudinaryConfigured(null));
  }, []);

  const handleFileSelect = (selected: File | null) => {
    setError("");
    if (!selected) {
      setFile(null);
      return;
    }
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF (.pdf) documents are supported.");
      return;
    }
    if (selected.size > MAX_PDF_SIZE_BYTES) {
      setError("PDF exceeds the 10 MB maximum file size.");
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select a PDF document to upload.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("description", description);
      formData.append("subject", subject);
      formData.append("semester", semester);
      formData.append("department", department);
      formData.append("category", category);

      const res = await fetch("/api/notes", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to upload note.");
        return;
      }

      setSuccess("Notes uploaded and published to the Notes Library!");
      setTimeout(() => {
        router.push("/notes");
        router.refresh();
      }, 900);
    } catch {
      setError("Network error during upload.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/notes">
            <ArrowLeft className="h-4 w-4" />
            Back to Notes Library
          </Link>
        </Button>

        {cloudinaryConfigured === false && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Cloudinary Storage Not Configured</p>
              <p className="mt-0.5 text-xs leading-relaxed">
                Set <code>CLOUDINARY_CLOUD_NAME</code>,{" "}
                <code>CLOUDINARY_API_KEY</code>, and{" "}
                <code>CLOUDINARY_API_SECRET</code> in <code>.env.local</code> to
                store uploaded PDFs. Server-side validation remains active.
              </p>
            </div>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Upload PDF Notes</CardTitle>
            <CardDescription>
              Share lecture notes, lab manuals, or exam prep guides with your
              campus. Max file size: 10 MB (PDF only).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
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

              <div className="space-y-2">
                <Label htmlFor="pdf-upload">PDF File</Label>
                <label
                  htmlFor="pdf-upload"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 px-6 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/70 dark:border-indigo-900/60 dark:bg-indigo-950/20 dark:hover:border-indigo-700"
                >
                  {file ? (
                    <div className="flex items-center gap-3 text-indigo-700 dark:text-indigo-300">
                      <FileText className="h-8 w-8" />
                      <div className="text-left">
                        <p className="text-sm font-semibold">{file.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatBytes(file.size)} • Click to replace
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="h-10 w-10 text-indigo-500" />
                      <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                        Click to choose a PDF document
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Only .pdf files up to 10 MB are accepted
                      </p>
                    </>
                  )}
                  <input
                    id="pdf-upload"
                    type="file"
                    accept="application/pdf,.pdf"
                    className="sr-only"
                    onChange={(e) =>
                      handleFileSelect(e.target.files?.[0] ?? null)
                    }
                  />
                </label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Note Title</Label>
                <Input
                  id="title"
                  placeholder="e.g. Operating Systems — Process Scheduling & Deadlocks"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Summarize key topics, chapters, or exam units covered in this PDF..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    placeholder="e.g. Operating Systems"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {NOTE_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select value={department} onValueChange={setDepartmentOverride}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Semester</Label>
                  <Select value={semester} onValueChange={setSemesterOverride}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SEMESTERS.map((sem) => (
                        <SelectItem key={sem} value={String(sem)}>
                          Semester {sem}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Validating &amp; Uploading PDF...
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4" />
                    Publish Note to Library
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
