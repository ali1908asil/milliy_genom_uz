"use client";
// Result detail — interpretation summary, marker cards, AI assistant chat
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeftIcon,
  StethoscopeIcon,
  ShieldAlertIcon,
  BotIcon,
  SendIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  Loader2Icon,
  SparklesIcon,
} from "lucide-react";

import { useApp } from "@/lib/store";
import { api } from "@/lib/api-client";
import type {
  HealthResultView,
  MarkerView,
  ResultSource,
  ResultStatus,
} from "@/lib/types";
import { CATEGORY_INFO, FLAG_INFO } from "@/lib/types";
import { DISCLAIMER_UZ } from "@/lib/guardrail";
import { formatDate, formatDateTime } from "@/lib/config";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const SOURCE_LABEL: Record<ResultSource, string> = {
  MANUAL: "Qo'lda kiritilgan",
  UPLOAD_PDF: "Yuklangan (PDF)",
  UPLOAD_IMAGE: "Yuklangan (rasm)",
  LAB_API: "Laboratoriyadan",
};

const STATUS_LABEL: Record<ResultStatus, string> = {
  PENDING: "Kutilmoqda",
  PARSED: "O'qildi",
  INTERPRETED: "Sharhlangan",
  REVIEWED: "Shifokor tekshirgan",
};

// Border-left color per flag
const FLAG_BORDER: Record<MarkerView["flag"], string> = {
  GREEN: "border-l-emerald-500",
  YELLOW: "border-l-amber-500",
  RED: "border-l-rose-500",
  GREY: "border-l-slate-400",
};

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  blocked?: boolean;
}

const SUGGESTED_QUESTIONS = [
  "Bu natija norma degani?",
  "Qaysi shifokorga borishim kerak?",
  "Qanday qo'shimcha tekshiruv kerak?",
];

export default function ResultDetailView() {
  const { selectedResultId, setView } = useApp();
  const [result, setResult] = useState<HealthResultView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Chat
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedResultId) {
      setError("Natija topilmadi");
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    (async () => {
      try {
        const r = await api.get<{ result: HealthResultView }>(
          `/api/results/${selectedResultId}`
        );
        if (alive) {
          setResult(r.result);
          setError(null);
        }
      } catch (e) {
        if (alive) {
          setError(e instanceof Error ? e.message : "Natijani yuklab bo'lmadi");
          toast.error("Natijani yuklab bo'lmadi");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [selectedResultId]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, chatLoading]);

  async function sendQuestion(q: string) {
    const question = q.trim();
    if (!question || chatLoading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setChatLoading(true);
    try {
      const resp = await api.post<{
        threadId?: string;
        answer: string;
        blocked: boolean;
        reason: string | null;
      }>("/api/ai/ask", {
        resultId: selectedResultId || undefined,
        question,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: resp.answer,
          blocked: resp.blocked,
        },
      ]);
      if (resp.blocked) {
        toast.warning("Javob guardrail tomonidan bloklandi. Shifokorga yo'naltirildi.");
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI javob bermadi";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Xatolik: ${msg}` },
      ]);
      toast.error(msg);
    } finally {
      setChatLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendQuestion(input);
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-6 md:py-10">
        <Skeleton className="mb-4 h-8 w-32" />
        <Skeleton className="mb-6 h-24 w-full" />
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-6">
        <Button variant="ghost" size="sm" onClick={() => setView("cabinet")} className="mb-4">
          <ArrowLeftIcon className="size-4" />
          Kabinet
        </Button>
        <Card className="border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/20">
          <CardContent className="p-6 text-rose-800 dark:text-rose-300">
            {error || "Natija topilmadi"}
          </CardContent>
        </Card>
      </div>
    );
  }

  const interp = result.interpretation;
  const isMock = interp?.aiModel?.startsWith("MOCK") ?? false;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-6 md:py-10">
      <Button variant="ghost" size="sm" onClick={() => setView("cabinet")} className="mb-4">
        <ArrowLeftIcon className="size-4" />
        Kabinet
      </Button>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">
            {formatDate(result.takenAt || result.createdAt)}
          </h1>
          <Badge variant="outline" className="text-xs">
            {SOURCE_LABEL[result.source]}
          </Badge>
        </div>
        <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          {STATUS_LABEL[result.status]}
        </Badge>
      </div>

      {/* Disclaimer banner */}
      <Alert className="mt-4 border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/20">
        <AlertTriangleIcon className="size-4 text-amber-700" />
        <AlertTitle className="text-amber-900 dark:text-amber-200">Muhim ogohlantirish</AlertTitle>
        <AlertDescription className="text-amber-900 dark:text-amber-200">
          {DISCLAIMER_UZ}
        </AlertDescription>
      </Alert>

      {/* Interpretation summary */}
      {interp && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Card className="mt-5 border-primary/30 bg-primary/[0.03]">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BotIcon className="size-5 text-primary" />
                  AI sharhi
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="text-xs text-muted-foreground">
                    AI: {interp.aiModel}
                  </Badge>
                  {isMock && (
                    <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-700 text-xs dark:bg-amber-950/40 dark:text-amber-300">
                      MOCK
                    </Badge>
                  )}
                  {interp.needsDoctorReview && (
                    <Badge variant="outline" className="border-amber-400 bg-amber-100 text-amber-800 text-xs dark:bg-amber-950/40 dark:text-amber-300">
                      <ShieldAlertIcon className="size-3" />
                      Shifokor auditi navbatida
                    </Badge>
                  )}
                </div>
              </div>
              <CardDescription>
                {formatDateTime(interp.createdAt)} • Guardrail: {interp.guardrailPassed ? "o'tdi" : "filtrlandi"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="whitespace-pre-wrap rounded-lg bg-card p-4 text-sm leading-relaxed shadow-sm">
                {interp.summaryUz}
              </div>

              {/* Next-step callout */}
              <div className="rounded-lg border-l-4 border-primary bg-primary/5 p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-md bg-primary/15 p-2 text-primary">
                    <StethoscopeIcon className="size-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-primary">
                      Keyingi qadam
                    </div>
                    <p className="mt-1 text-sm font-medium leading-relaxed">
                      {interp.nextStepUz}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Markers list */}
      <section className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">Ko'rsatkichlar ({result.markers.length})</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {result.markers.map((m, idx) => {
            const fi = FLAG_INFO[m.flag];
            const ci = CATEGORY_INFO[m.category];
            return (
              <motion.div
                key={m.id || `${m.code}-${idx}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.2 }}
              >
                <Card className={`border-l-4 ${FLAG_BORDER[m.flag]} py-0`}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                    {/* Left */}
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={`size-2.5 shrink-0 rounded-full ${fi.dotClass}`} aria-hidden />
                      <div className="min-w-0">
                        <div className="truncate font-medium">{m.nameUz}</div>
                        <div className="text-xs text-muted-foreground">{m.code}</div>
                      </div>
                    </div>
                    {/* Center: value */}
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-bold tabular-nums">{m.value}</span>
                      <span className="text-sm text-muted-foreground">{m.unit}</span>
                    </div>
                    {/* Right: badges */}
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex gap-1.5">
                        <Badge variant="outline" className={`text-xs ${ci.color === "green" ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300" : ci.color === "yellow" ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300" : "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>
                          {ci.label}
                        </Badge>
                        <Badge variant="outline" className={`text-xs ${fi.badgeClass}`}>
                          {fi.emoji} {fi.label}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Norma: {m.refRangeLabel}
                      </div>
                    </div>
                  </CardContent>
                  {m.category === "B" && (
                    <div className="border-t border-amber-200/60 bg-amber-50/60 px-4 py-2 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-300">
                      ⚠️ Xavf darajasi — shifokor auditi talab qiladi
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* AI assistant chat */}
      <section className="mt-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="rounded-md bg-primary/15 p-1.5 text-primary">
                  <BotIcon className="size-4" />
                </div>
                AI Yordamchi
              </CardTitle>
              <Badge variant="outline" className="text-xs text-muted-foreground">
                Bu natija haqida
              </Badge>
            </div>
            <CardDescription>
              Savollaringizni yozing. AI bilim bazasidan javob beradi — tashxis qo'ymaydi.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Chat window */}
            <div className="max-h-80 overflow-y-auto rounded-lg border bg-muted/20 p-3 scroll-mg">
              {messages.length === 0 && !chatLoading && (
                <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-muted-foreground">
                  <SparklesIcon className="size-6 text-primary/60" />
                  <p>Savol bering — masalan:</p>
                  <div className="mt-1 flex flex-wrap justify-center gap-2">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendQuestion(q)}
                        className="rounded-full border bg-card px-3 py-1.5 text-xs transition-colors hover:border-primary hover:text-primary"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : m.blocked
                          ? "bg-amber-100 text-amber-900 rounded-bl-sm dark:bg-amber-950/40 dark:text-amber-200"
                          : "bg-card border rounded-bl-sm"
                      }`}
                    >
                      {m.blocked && (
                        <div className="mb-1 flex items-center gap-1 text-xs font-medium">
                          <ShieldAlertIcon className="size-3" />
                          Guardrail javobni filtrladi
                        </div>
                      )}
                      <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border bg-card px-3.5 py-2 text-sm text-muted-foreground shadow-sm">
                      <Loader2Icon className="size-4 animate-spin" />
                      Yozmoqda...
                    </div>
                  </div>
                )}
              </div>
              <div ref={chatEndRef} />
            </div>

            {/* Guardrail reminder */}
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheckIcon className="size-3.5" />
              AI tashxis qo'ymaydi va dori tavsiya qilmaydi. Doim shifokorga yo'naltiradi.
            </p>

            {/* Input */}
            <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Savolingizni yozing..."
                  rows={2}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendQuestion(input);
                    }
                  }}
                  className="resize-none"
                  maxLength={1000}
                />
              </div>
              <Button type="submit" disabled={!input.trim() || chatLoading} className="h-full sm:h-auto">
                <SendIcon className="size-4" />
                Yuborish
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
