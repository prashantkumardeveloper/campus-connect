"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  Check,
  Code2,
  Copy,
  Eraser,
  Loader2,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { ChatDTO, ChatMessageDTO } from "@/types";
import { COMMUNITY_SUBJECTS, SUGGESTED_AI_PROMPTS } from "@/utils/constants";

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-950 dark:text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-xs text-indigo-700 dark:bg-slate-800 dark:text-indigo-300"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const parts = content.split(/(```[\s\S]*?```)/g);

  const handleCopy = (code: string, idx: number) => {
    void navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  return (
    <div className="space-y-3 text-sm leading-relaxed">
      {parts.map((part, idx) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const lines = part.slice(3, -3).split("\n");
          const lang = lines[0]?.trim() || "code";
          const code = lines.slice(1).join("\n");
          return (
            <div
              key={idx}
              className="overflow-hidden rounded-xl border border-slate-700/60 bg-slate-950 text-slate-100"
            >
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Code2 className="h-3.5 w-3.5 text-indigo-400" />
                  {lang}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(code, idx)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-6">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        const lines = part.split("\n");
        return (
          <div key={idx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;
              if (trimmed.startsWith("### ")) {
                return (
                  <h4
                    key={lIdx}
                    className="pt-1 text-base font-bold text-slate-900 dark:text-white"
                  >
                    {renderInlineMarkdown(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith("> ")) {
                return (
                  <blockquote
                    key={lIdx}
                    className="rounded-lg border-l-4 border-amber-400 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
                  >
                    {renderInlineMarkdown(trimmed.slice(2))}
                  </blockquote>
                );
              }
              return <p key={lIdx}>{renderInlineMarkdown(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function DoubtsPage() {
  const [chats, setChats] = useState<ChatDTO[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [subject, setSubject] = useState<string>("Data Structures & Algorithms");
  const [question, setQuestion] = useState("");
  const [openaiConfigured, setOpenaiConfigured] = useState<boolean>(false);
  const [allowDemoFallback, setAllowDemoFallback] = useState<boolean>(true);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadChatMessages = useCallback(async (chatId: string) => {
    setLoadingMessages(true);
    setError("");
    try {
      const res = await fetch(`/api/doubts/chats/${chatId}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load conversation");
      setActiveChatId(chatId);
      setMessages(json.messages ?? []);
      if (json.chat?.subject) setSubject(json.chat.subject);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load conversation."
      );
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/doubts/chats", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!active || !res.ok) return;
        setChats(json.chats ?? []);
        setOpenaiConfigured(Boolean(json.configured));
        if (json.chats?.length > 0) {
          const firstId = json.chats[0].id as string;
          setActiveChatId(firstId);
          const msgRes = await fetch(`/api/doubts/chats/${firstId}`, {
            cache: "no-store",
          });
          const msgJson = await msgRes.json();
          if (active && msgRes.ok) {
            setMessages(msgJson.messages ?? []);
            if (msgJson.chat?.subject) setSubject(msgJson.chat.subject);
          }
        }
      })
      .finally(() => {
        if (active) setLoadingChats(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
    setError("");
  };

  const handleClearChat = async () => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    const res = await fetch(`/api/doubts/chats/${activeChatId}?clearOnly=true`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages([]);
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, messageCount: 0 } : c
        )
      );
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    const res = await fetch(`/api/doubts/chats/${chatId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setMessages([]);
      }
    }
  };

  const handleAsk = async (promptOverride?: string, subjectOverride?: string) => {
    const q = (promptOverride ?? question).trim();
    if (!q || sending) return;

    setError("");
    setSending(true);
    const chosenSubject = subjectOverride ?? subject;

    try {
      const res = await fetch("/api/doubts/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: activeChatId ?? undefined,
          subject: chosenSubject,
          question: q,
          allowDemoFallback,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to get AI response.");
      }

      setOpenaiConfigured(Boolean(json.configured));
      setActiveChatId(json.chat.id);
      setMessages((prev) => [...prev, json.userMessage, json.assistantMessage]);
      setChats((prev) => {
        const exists = prev.some((c) => c.id === json.chat.id);
        if (exists) {
          return [
            json.chat,
            ...prev.filter((c) => c.id !== json.chat.id),
          ];
        }
        return [json.chat, ...prev];
      });
      if (!promptOverride) setQuestion("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit question."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <AppShell showFooter={false}>
      <div className="mx-auto flex h-[calc(100vh-4.1rem)] max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:px-8">
        {/* Sidebar: Conversation History */}
        <Card className="flex w-full shrink-0 flex-col overflow-hidden lg:w-72">
          <div className="flex items-center justify-between border-b border-slate-200/80 p-4 dark:border-slate-800">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Doubt History
            </div>
            <Button size="sm" onClick={handleNewChat}>
              <MessageSquarePlus className="h-3.5 w-3.5" />
              New Chat
            </Button>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto p-3 max-h-48 lg:max-h-none">
            {loadingChats ? (
              <div className="flex items-center justify-center py-8 text-xs text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading history...
              </div>
            ) : chats.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No previous doubt threads yet. Ask your first question!
              </p>
            ) : (
              chats.map((chat) => (
                <div
                  key={chat.id}
                  className={cn(
                    "group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition-colors",
                    activeChatId === chat.id
                      ? "bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800/60"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => loadChatMessages(chat.id)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className="truncate font-medium">{chat.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {chat.subject} • {formatRelativeTime(chat.lastMessageAt)}
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-label="Delete chat"
                    onClick={() => handleDeleteChat(chat.id)}
                    className="rounded p-1 text-slate-400 opacity-70 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Main Chat Area */}
        <Card className="flex flex-1 flex-col overflow-hidden">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-3.5 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-56">
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Subject Context" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMUNITY_SUBJECTS.map((subj) => (
                      <SelectItem key={subj} value={subj}>
                        {subj}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Badge variant={openaiConfigured ? "success" : "warning"}>
                {openaiConfigured
                  ? "OpenAI Live Mode"
                  : "Demo Mode (OPENAI_API_KEY not set)"}
              </Badge>
            </div>

            <div className="flex items-center gap-3">
              {!openaiConfigured && (
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span>Sample Demo Fallback</span>
                  <Switch
                    checked={allowDemoFallback}
                    onCheckedChange={setAllowDemoFallback}
                  />
                </label>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={handleClearChat}
                disabled={messages.length === 0}
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear Chat
              </Button>
            </div>
          </div>

          {!openaiConfigured && (
            <div className="flex items-start gap-2.5 border-b border-amber-200/80 bg-amber-50/80 px-5 py-2.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Configuration Notice:</strong>{" "}
                <code>OPENAI_API_KEY</code> is not configured on the server.
                Responses generated below are clearly labelled{" "}
                <strong>Demo Mode</strong> sample explanations—never live OpenAI
                completions. Add <code>OPENAI_API_KEY</code> in{" "}
                <code>.env.local</code> for live AI tutoring.
              </span>
            </div>
          )}

          {/* Messages Viewport */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {loadingMessages ? (
              <div className="flex items-center justify-center py-20 text-sm text-slate-500">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="mx-auto max-w-2xl py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                  CampusConnect AI Doubt Solver
                </h2>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  Ask conceptual questions, request step-by-step derivations, or
                  debug code snippets for any university course.
                </p>

                <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
                  {SUGGESTED_AI_PROMPTS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setSubject(item.subject);
                        void handleAsk(item.prompt, item.subject);
                      }}
                      className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-indigo-700 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {item.subject}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-3",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[78%]",
                      msg.role === "user"
                        ? "bg-indigo-600 text-white"
                        : "border border-slate-200/80 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="mb-2 flex items-center gap-2">
                        <Badge variant={msg.isDemo ? "warning" : "success"}>
                          {msg.isDemo
                            ? "Sample Demo Response"
                            : `OpenAI (${msg.model || "gpt-4o-mini"})`}
                        </Badge>
                      </div>
                    )}
                    <FormattedMessage content={msg.content} />
                  </div>

                  {msg.role === "user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <UserIcon className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/80">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                  Generating explanation...
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleAsk();
            }}
            className="border-t border-slate-200/80 p-4 dark:border-slate-800"
          >
            <div className="flex items-end gap-3">
              <Textarea
                rows={2}
                placeholder="Ask an academic question or paste code to explain (Ctrl+Enter to send)..."
                className="min-h-[56px] resize-none"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    void handleAsk();
                  }
                }}
              />
              <Button
                type="submit"
                size="lg"
                disabled={!question.trim() || sending}
                className="h-12 px-5"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">Ask</span>
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
