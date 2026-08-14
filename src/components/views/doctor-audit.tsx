"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  MessageSquare,
  FileText,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/config";
import { FLAG_INFO, type Flag, type AuditVerdict } from "@/lib/types";
import { cn } from "@/lib/utils";

// Shapes returned by GET /api/doctor/audit
interface MarkerLite {
  code: string;
  nameUz: string;
  value: number;
  unit: string;
  flag: Flag;
}

interface AuditQueueItem {
  id: string;
  verdict: AuditVerdict;
  note?: string | null;
  createdAt: string;
  needsDoctorReview: boolean;
  userName: string;
  kind: "interpretation" | "ai_message" | "other";
  summaryUz: string;
  nextStepUz?: string | null;
  resultId?: string | null;
  resultMarkers: MarkerLite[];
  aiMessageId?: string | null;
}

interface AuditResponse {
  items: AuditQueueItem[];
}

const VERDICT_BADGE: Record<AuditVerdict, { label: string; className: string }> = {
  PENDING: {
    label: "Kutilmoqda",
    className: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  },
  OK: {
    label: "Tasdiqlangan",
    className: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900",
  },
  NEEDS_FIX: {
    label: "Tuzatish kerak",
    className: "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900",
  },
};

function StatCard({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: number;
  tone: "pending" | "ok" | "fix";
  icon: typeof Clock;
}) {
  const toneClass =
    tone === "ok"
      ? "text-emerald-600"
      : tone === "fix"
        ? "text-rose-600"
        : "text-amber-600";
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={cn("text-2xl font-bold mt-1", toneClass)}>{value}</p>
        </div>
        <div className={cn("rounded-lg p-2 bg-muted", toneClass)}>
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </div>
    </Card>
  );
}

function QueueItem({ item, onResolved }: { item: AuditQueueItem; onResolved: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isPending = item.verdict === "PENDING";

  const isInterpretation = item.kind === "interpretation";
  const content = item.summaryUz ?? "—";
  const hasRed = item.resultMarkers?.some((m) => m.flag === "RED");

  const handleVerdict = async (verdict: "OK" | "NEEDS_FIX") => {
    if (verdict === "NEEDS_FIX" && !note.trim()) {
      toast.error("Tuzatish kerak bo'lsa, izoh majburiy.");
      setShowNote(true);
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/api/doctor/audit", {
        auditLogId: item.id,
        verdict,
        note: note.trim() || undefined,
      });
      toast.success(
        verdict === "OK"
          ? "✅ Audit natijasi tasdiqlandi."
          : "⚠️ Tuzatish so'robi yuborildi."
      );
      onResolved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
    >
      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={
                isInterpretation
                  ? "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800"
                  : "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700"
              }
            >
              {isInterpretation ? (
                <>
                  <FileText className="size-3" /> Natija sharhi
                </>
              ) : (
                <>
                  <MessageSquare className="size-3" /> AI javob
                </>
              )}
            </Badge>
            <Badge variant="outline" className={VERDICT_BADGE[item.verdict].className}>
              {VERDICT_BADGE[item.verdict].label}
            </Badge>
            {hasRed && (
              <Badge
                variant="outline"
                className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800"
              >
                B-toifa (xavf)
              </Badge>
            )}
          </div>
          <CardTitle className="text-sm font-medium text-muted-foreground mt-1">
            <Clock className="inline size-3 mr-1" aria-hidden="true" />
            {formatDateTime(item.createdAt)}
            {item.userName && item.userName !== "—" && (
              <span className="ml-2 text-foreground">
                • Bemor: <strong className="font-semibold">{item.userName}</strong>
              </span>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          <blockquote className="border-l-4 border-primary/30 bg-muted/40 px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap rounded-r">
            {content}
          </blockquote>

          {item.nextStepUz && (
            <div className="rounded-md border-l-2 border-primary/40 bg-primary/5 px-3 py-2 text-xs">
              <span className="font-medium text-primary">Keyingi qadam: </span>
              <span className="text-foreground">{item.nextStepUz}</span>
            </div>
          )}

          {item.resultMarkers && item.resultMarkers.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                aria-expanded={expanded}
              >
                Ko&apos;rsatkichlar ({item.resultMarkers.length})
                {expanded ? (
                  <ChevronUp className="size-3" />
                ) : (
                  <ChevronDown className="size-3" />
                )}
              </button>
              {expanded && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.resultMarkers.map((m, idx) => {
                    const info = FLAG_INFO[m.flag];
                    return (
                      <span
                        key={`${m.code}-${idx}`}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs",
                          info.badgeClass
                        )}
                      >
                        <span className={cn("size-1.5 rounded-full", info.dotClass)} />
                        {m.nameUz}: {m.value} {m.unit}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {isPending && (
            <div className="space-y-2 border-t pt-3">
              {showNote && (
                <Textarea
                  placeholder="Tuzatish izohi (majburiy) — KB yoki AI javobini qanday tuzatish kerak?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  aria-label="Audit izohi"
                />
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => handleVerdict("OK")}
                  disabled={submitting}
                  className="bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="size-4" />
                  )}
                  To&apos;g&apos;ri
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowNote(true);
                    if (note.trim()) handleVerdict("NEEDS_FIX");
                  }}
                  disabled={submitting}
                  className="border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40"
                >
                  <AlertTriangle className="size-4" />
                  Tuzatish kerak
                </Button>
                {!showNote && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowNote(true)}
                    className="text-muted-foreground"
                  >
                    Izoh qo&apos;shish
                  </Button>
                )}
              </div>
            </div>
          )}

          {!isPending && item.note && (
            <p className="border-t pt-2 text-xs text-muted-foreground">
              <strong>Izoh:</strong> {item.note}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function DoctorAuditView() {
  const [items, setItems] = useState<AuditQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<AuditResponse>("/api/doctor/audit");
      setItems(data.items ?? []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Audit navbatini yuklab bo'lmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pendingCount = items.filter((i) => i.verdict === "PENDING").length;
  const okCount = items.filter((i) => i.verdict === "OK").length;
  const needsFixCount = items.filter((i) => i.verdict === "NEEDS_FIX").length;
  const pendingItems = items.filter((i) => i.verdict === "PENDING");
  const resolvedItems = items.filter((i) => i.verdict !== "PENDING");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ClipboardCheck className="size-6 text-primary" aria-hidden="true" />
          Audit navbati
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          AI javoblarini sifat nazorati. B-toifa (xavf) javoblari majburiy tekshiriladi.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Kutilmoqda" value={pendingCount} tone="pending" icon={Clock} />
        <StatCard label="Tasdiqlangan" value={okCount} tone="ok" icon={CheckCircle2} />
        <StatCard label="Tuzatish kerak" value={needsFixCount} tone="fix" icon={AlertTriangle} />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="mt-3 h-16 w-full" />
              <Skeleton className="mt-2 h-8 w-40" />
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card className="p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={load}>
            Qayta urinish
          </Button>
        </Card>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-lg">🎉 Audit navbati bo&apos;sh.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Barcha javoblar tekshirilgan.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {pendingItems.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                Kutilmoqda ({pendingItems.length})
              </h2>
              <div className="max-h-[700px] overflow-y-auto scroll-mg space-y-3 pr-1">
                {pendingItems.map((item) => (
                  <QueueItem key={item.id} item={item} onResolved={load} />
                ))}
              </div>
            </section>
          )}

          {resolvedItems.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                Yakunlangan ({resolvedItems.length})
              </h2>
              <div className="max-h-[500px] overflow-y-auto scroll-mg space-y-3 pr-1 opacity-80">
                {resolvedItems.map((item) => (
                  <QueueItem key={item.id} item={item} onResolved={load} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
