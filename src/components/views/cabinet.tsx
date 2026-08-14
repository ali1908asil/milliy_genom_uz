"use client";
// User dashboard home — results list, quick actions, mini trend preview
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  PlusIcon,
  FileTextIcon,
  FlaskConicalIcon,
  TrendingUpIcon,
  ChevronRightIcon,
  AlertCircleIcon,
  SparklesIcon,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceArea,
  Tooltip,
} from "recharts";

import { useApp } from "@/lib/store";
import { api } from "@/lib/api-client";
import type { HealthResultView, MarkerView, ResultSource } from "@/lib/types";
import { CATEGORY_INFO, FLAG_INFO } from "@/lib/types";
import { FREE_RESULT_LIMIT, formatDate } from "@/lib/config";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";

const SOURCE_LABEL: Record<ResultSource, string> = {
  MANUAL: "Qo'lda",
  UPLOAD_PDF: "Yuklang (PDF)",
  UPLOAD_IMAGE: "Yuklang (rasm)",
  LAB_API: "Lab",
};

// Overall status for a result: worst flag wins (RED > YELLOW > GREY > GREEN)
function worstFlag(markers: MarkerView[]) {
  const order = { RED: 3, YELLOW: 2, GREY: 1, GREEN: 0 } as const;
  let worst: MarkerView["flag"] = "GREEN";
  for (const m of markers) {
    if (order[m.flag] > order[worst]) worst = m.flag;
  }
  return worst;
}

export default function CabinetView() {
  const { session, setView, setSelectedResultId } = useApp();
  const [results, setResults] = useState<HealthResultView[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await api.get<{ results: HealthResultView[] }>("/api/results");
        if (alive) setResults(r.results);
      } catch (e) {
        if (alive) {
          setError(e instanceof Error ? e.message : "Natijalarni yuklab bo'lmadi");
          toast.error("Natijalarni yuklab bo'lmadi");
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Top markers for trend preview (those that appear in >=2 results, take first 2)
  const trendData = useMemo(() => {
    if (!results || results.length < 2) return null;
    const sorted = [...results].sort(
      (a, b) =>
        new Date(a.takenAt || a.createdAt).getTime() -
        new Date(b.takenAt || b.createdAt).getTime()
    );
    // Count occurrences per code
    const counts = new Map<string, number>();
    for (const r of sorted)
      for (const m of r.markers)
        counts.set(m.code, (counts.get(m.code) || 0) + 1);
    const topCodes = [...counts.entries()]
      .filter(([, c]) => c >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([c]) => c);
    if (topCodes.length === 0) return null;
    const series = topCodes.map((code) => {
      const first = sorted
        .find((r) => r.markers.some((m) => m.code === code))
        ?.markers.find((m) => m.code === code);
      return {
        code,
        nameUz: first?.nameUz || code,
        unit: first?.unit || "",
        refLow: first?.refLow ?? null,
        refHigh: first?.refHigh ?? null,
        points: sorted.map((r) => {
          const m = r.markers.find((x) => x.code === code);
          return m
            ? {
                date: formatDate(r.takenAt || r.createdAt),
                value: m.value,
                flag: m.flag,
              }
            : null;
        }).filter(Boolean) as { date: string; value: number; flag: MarkerView["flag"] }[],
      };
    });
    return series;
  }, [results]);

  const atFreeLimit =
    session?.plan === "FREE" && (results?.length ?? 0) >= FREE_RESULT_LIMIT;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-10">
      {/* Welcome header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Salom, {session?.name || "Foydalanuvchi"} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sog'liq natijalaringizni bir joyda kuzating.
          </p>
        </div>
        <Badge
          className={
            session?.plan === "PREMIUM"
              ? "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
              : "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }
          variant="outline"
        >
          {session?.plan === "PREMIUM" ? (
            <>
              <SparklesIcon className="size-3.5" /> Premium
            </>
          ) : (
            "Bepul reja"
          )}
        </Badge>
      </div>

      {/* FREE plan usage banner */}
      {session?.plan === "FREE" && results !== null && (
        <Card className="mt-4 border-amber-200 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/20">
          <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between md:p-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm font-medium text-amber-900 dark:text-amber-200">
                <AlertCircleIcon className="size-4" />
                Bepul: {results.length}/{FREE_RESULT_LIMIT} natija ishlatildi
              </div>
              <Progress
                className="mt-2 h-2 bg-amber-200/60"
                value={(results.length / FREE_RESULT_LIMIT) * 100}
              />
            </div>
            {atFreeLimit && (
              <Button
                onClick={() => setView("subscription")}
                className="bg-gold-gradient text-amber-950 hover:opacity-90"
              >
                <SparklesIcon className="size-4" />
                Premiumga o'ting — cheksiz natija
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick action */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-6"
      >
        <Button
          size="lg"
          className="w-full h-14 text-base md:w-auto"
          onClick={() => setView("result-new")}
        >
          <PlusIcon className="size-5" />
          Yangi natija qo'shish
        </Button>
      </motion.div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Results list (main column) */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Mening natijalarim</h2>
            {results && results.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView("history")}
                className="text-muted-foreground"
              >
                <TrendingUpIcon className="size-4" />
                To'liq tarix
              </Button>
            )}
          </div>

          {error && (
            <Card className="border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/20">
              <CardContent className="p-4 text-sm text-rose-800 dark:text-rose-300">
                {error}
              </CardContent>
            </Card>
          )}

          {results === null && !error && (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="h-5 w-32" />
                    <div className="mt-3 flex gap-2">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {results && results.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                <div className="rounded-full bg-primary/10 p-6">
                  <FlaskConicalIcon className="size-10 text-primary" />
                </div>
                <div>
                  <p className="text-base font-medium">Hali natijangiz yo'q</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Birinchi tahlilingizni qo'shing va AI bilan sodda sharh oling.
                  </p>
                </div>
                <Button onClick={() => setView("result-new")}>
                  <PlusIcon className="size-4" />
                  Birinchi natijani qo'shish
                </Button>
              </CardContent>
            </Card>
          )}

          {results && results.length > 0 && (
            <div className="max-h-[600px] space-y-3 overflow-y-auto pr-1 scroll-mg">
              {results.map((r, idx) => {
                const status = worstFlag(r.markers);
                const statusInfo = FLAG_INFO[status];
                const date = formatDate(r.takenAt || r.createdAt);
                return (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.2 }}
                  >
                    <Card
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedResultId(r.id);
                        setView("result-detail");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedResultId(r.id);
                          setView("result-detail");
                        }
                      }}
                      className="cursor-pointer transition-all hover:shadow-md hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <CardContent className="p-4 md:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`inline-block size-2.5 rounded-full ${statusInfo.dotClass}`} aria-hidden />
                            <span className="text-sm font-semibold">{date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {SOURCE_LABEL[r.source]}
                            </Badge>
                            <Badge className={`${statusInfo.badgeClass} border`} variant="outline">
                              {statusInfo.emoji} {statusInfo.label}
                            </Badge>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {r.markers.slice(0, 3).map((m) => (
                            <span
                              key={m.id || m.code}
                              className="inline-flex items-center gap-1.5 rounded-md border bg-muted/40 px-2 py-1 text-xs"
                              title={`${m.nameUz}: ${m.value} ${m.unit}`}
                            >
                              <span className={`size-2 rounded-full ${FLAG_INFO[m.flag].dotClass}`} aria-hidden />
                              <span className="font-medium text-foreground">{m.code}</span>
                              <span className="text-muted-foreground">
                                {m.value} {m.unit}
                              </span>
                            </span>
                          ))}
                          {r.markers.length > 3 && (
                            <span className="inline-flex items-center rounded-md border border-dashed px-2 py-1 text-xs text-muted-foreground">
                              +{r.markers.length - 3}
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-end text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            Batafsil <ChevronRightIcon className="size-3" />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column — trend preview */}
        <div className="lg:col-span-1">
          {trendData ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUpIcon className="size-4 text-primary" />
                  So'nggi trend
                </CardTitle>
                <CardDescription>
                  Ko'rsatkichlar dinamikasi bo'yicha qisqa ko'rinish
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {trendData.map((s) => {
                  const minY = Math.min(...s.points.map((p) => p.value));
                  const maxY = Math.max(...s.points.map((p) => p.value));
                  const pad = (maxY - minY) * 0.15 || 1;
                  const yMin = Math.min(minY - pad, s.refLow ?? minY - pad);
                  const yMax = Math.max(maxY + pad, s.refHigh ?? maxY + pad);
                  return (
                    <div key={s.code}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium">
                          {s.nameUz}{" "}
                          <span className="text-muted-foreground">({s.code})</span>
                        </span>
                        <span className="text-muted-foreground">{s.unit}</span>
                      </div>
                      <div className="h-28 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={s.points}
                            margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                          >
                            {s.refLow != null && s.refHigh != null && (
                              <ReferenceArea
                                y1={s.refLow}
                                y2={s.refHigh}
                                fill="oklch(0.62 0.15 155 / 0.12)"
                                stroke="none"
                              />
                            )}
                            <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                            <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="oklch(0.5 0.02 190)" />
                            <YAxis
                              tick={{ fontSize: 10 }}
                              stroke="oklch(0.5 0.02 190)"
                              domain={[yMin, yMax]}
                              width={36}
                            />
                            <Tooltip
                              contentStyle={{
                                fontSize: 12,
                                borderRadius: 8,
                                border: "1px solid var(--border)",
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="value"
                              stroke="oklch(0.45 0.09 190)"
                              strokeWidth={2}
                              dot={{ r: 3, fill: "oklch(0.45 0.09 190)" }}
                              isAnimationActive
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  );
                })}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setView("history")}
                >
                  To'liq tarix
                  <ChevronRightIcon className="size-4" />
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed bg-muted/30">
              <CardContent className="flex flex-col items-center gap-2 p-6 text-center">
                <FileTextIcon className="size-8 text-muted-foreground" />
                <p className="text-sm font-medium">Trend uchun 2+ natija kerak</p>
                <p className="text-xs text-muted-foreground">
                  Bir nechta natija qo'shsangiz, ko'rsatkichlar dinamikasini ko'rasiz.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
