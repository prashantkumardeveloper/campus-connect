"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  KeyRound,
  Mail,
  Loader2,
  Palette,
  Phone,
  Server,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/layout/app-shell";
import { siteConfig } from "@/config/site";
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
import { Switch } from "@/components/ui/switch";
import type { PublicUser } from "@/types";

const emptySubscribe = () => () => {};

function NotificationPreferencesCard({
  initialPrefs,
  onSaved,
}: {
  initialPrefs: {
    emailNotifications: boolean;
    eventReminders: boolean;
    communityMentions: boolean;
  };
  onSaved: (user: PublicUser) => void;
}) {
  const [prefs, setPrefs] = useState(initialPrefs);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState("");

  const handleSavePrefs = async () => {
    setSavingPrefs(true);
    setPrefsMsg("");
    try {
      const res = await fetch("/api/profile/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });
      const json = await res.json();
      if (res.ok) {
        onSaved(json.user);
        setPrefsMsg("Notification preferences saved.");
      }
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Bell className="h-5 w-5 text-violet-600" />
          Notifications
        </CardTitle>
        <CardDescription>
          Control which campus alerts are enabled for your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Email Notifications</p>
            <p className="text-xs text-slate-500">
              Receive weekly digests of top notes in your department.
            </p>
          </div>
          <Switch
            checked={prefs.emailNotifications}
            onCheckedChange={(v) =>
              setPrefs({ ...prefs, emailNotifications: v })
            }
          />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Event Reminders</p>
            <p className="text-xs text-slate-500">
              Remind me before registered hackathons and workshops.
            </p>
          </div>
          <Switch
            checked={prefs.eventReminders}
            onCheckedChange={(v) => setPrefs({ ...prefs, eventReminders: v })}
          />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Community Replies</p>
            <p className="text-xs text-slate-500">
              Notify me when classmates comment on my discussion threads.
            </p>
          </div>
          <Switch
            checked={prefs.communityMentions}
            onCheckedChange={(v) =>
              setPrefs({ ...prefs, communityMentions: v })
            }
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button onClick={handleSavePrefs} disabled={savingPrefs}>
            {savingPrefs ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Save Preferences"
            )}
          </Button>
          {prefsMsg && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {prefsMsg}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [health, setHealth] = useState<{
    database: { configured: boolean; connected: boolean };
    openai: { configured: boolean; model: string };
    cloudinary: { configured: boolean };
  } | null>(null);

  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.services) setHealth(data.services);
      })
      .catch(() => {});
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordMsg(null);
    try {
      const res = await fetch("/api/profile/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPasswordMsg({
          type: "err",
          text: json.error || "Could not update password.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setPasswordMsg({ type: "ok", text: "Password updated successfully." });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Settings
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configure appearance, notification preferences, security, and
            service status.
          </p>
        </div>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Palette className="h-5 w-5 text-indigo-600" />
              Appearance
            </CardTitle>
            <CardDescription>
              Switch between light, dark, or system theme.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {mounted &&
              (["light", "dark", "system"] as const).map((mode) => (
                <Button
                  key={mode}
                  variant={theme === mode ? "default" : "outline"}
                  onClick={() => setTheme(mode)}
                  className="capitalize"
                >
                  {mode} Mode
                </Button>
              ))}
          </CardContent>
        </Card>

        {/* Notifications */}
        <NotificationPreferencesCard
          key={user?.id ?? "guest"}
          initialPrefs={
            user?.preferences ?? {
              emailNotifications: true,
              eventReminders: true,
              communityMentions: true,
            }
          }
          onSaved={setUser}
        />

        {/* Security / Change Password */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <KeyRound className="h-5 w-5 text-indigo-600" />
              Account Security
            </CardTitle>
            <CardDescription>
              Update your password. Passwords are always hashed with bcrypt.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
              {passwordMsg && (
                <div
                  className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
                    passwordMsg.type === "ok"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                  }`}
                >
                  {passwordMsg.type === "ok" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{passwordMsg.text}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="curr-pass">Current Password</Label>
                <Input
                  id="curr-pass"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-pass">New Password</Label>
                <Input
                  id="new-pass"
                  type="password"
                  placeholder="Min 8 chars, letters + numbers"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" disabled={savingPassword}>
                {savingPassword ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Update Password"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Integration Diagnostics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Server className="h-5 w-5 text-emerald-600" />
              Environment &amp; Integration Status
            </CardTitle>
            <CardDescription>
              Live status reported by the server health endpoint (no secrets
              exposed).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {health ? (
              <>
                <Badge
                  variant={health.database.connected ? "success" : "destructive"}
                >
                  MongoDB:{" "}
                  {health.database.connected ? "Connected" : "Disconnected"}
                </Badge>
                <Badge
                  variant={health.openai.configured ? "success" : "warning"}
                >
                  OpenAI:{" "}
                  {health.openai.configured
                    ? `Configured (${health.openai.model})`
                    : "Not Configured (Demo Mode active)"}
                </Badge>
                <Badge
                  variant={health.cloudinary.configured ? "success" : "warning"}
                >
                  Cloudinary:{" "}
                  {health.cloudinary.configured
                    ? "Configured"
                    : "Not Configured"}
                </Badge>
              </>
            ) : (
              <span className="text-xs text-slate-500">
                Checking service status...
              </span>
            )}
          </CardContent>
        </Card>

        {/* Developer Support */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Developer &amp; Support</CardTitle>
            <CardDescription>
              {siteConfig.name} — Developed by {siteConfig.developerName}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4 text-sm">
            <a
              href={siteConfig.emailUrl}
              className="inline-flex items-center gap-2 text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <Mail className="h-4 w-4" />
              {siteConfig.supportEmail}
            </a>
            <a
              href={siteConfig.phoneUrl}
              className="inline-flex items-center gap-2 text-violet-600 hover:underline dark:text-violet-400"
            >
              <Phone className="h-4 w-4" />
              {siteConfig.supportPhone}
            </a>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
