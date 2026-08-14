"use client";
// Health history — trend charts per marker + comparison table
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeftIcon, TrendingUpIcon, TableIcon, FlaskConicalIcon } from "lucide-react";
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
import type { HealthResultView, MarkerView, Flag } from "@/lib/types";
import { FLAG_INFO } from "@/lib/types";
import { formatDate } from "@/lib/config";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

type RangeKey = "all" | "90" | "30" | "7";

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "all", label: "Barchasi" },
  { key: "90", label: "90 kun" },
  { key: "30", label: "30 kun" },
  { key: "7", label: "7 kun" },
];

const FLAG_CELL_CLASS: Record<Flag, string> = {
  GREEN: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300",
  YELLOW: "bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300",
  RED: "bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-300",
  GREY: "bg-slate-50 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300",
};

interface MarkerTrend {
  code: string;
  nameUz: string;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  points: { date: string; value: number; flag: Flag }[];
  latestValue: number;
  latestFlag: Flag;
}

export default function HistoryView() {
  const { setView } = useApp();
  const [results, setResults] = useState<HealthResultView[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<RangeKey>("all");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await api.get<{ results: HealthResultView[] }>("/api/results");
        if (alive) setResults(r.results);
      } catch (e) {
        if (alive) {
          setError(e instanceof Error ? e.message : "Tarixni yuklab bo'lmadi");
          toast.error("Tarixni yuklab bo'lmadi");
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Filter results by date range
  const filteredResults = useMemo(() => {
    if (!results) return null;
    if (range === "all") return [...results].sort(
      (a, b) => new Date(a.takenAt || a.createdAt).getTime() - new Date(b.takenAt || b.createdAt).getTime()
    );
    const days = Number(range);
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return results
      .filter((r) => new Date(r.takenAt || r.createdAt).getTime() >= cutoff)
      .sort(
        (a, b) =>
          new Date(a.takenAt || a.createdAt).getTime() -
          new Date(b.takenAt || b.createdAt).getTime()
      );
  }, [results, range]);

  // Build trend series per marker (only those appearing in >=2 results)
  const trends = useMemo<MarkerTrend[]>(() => {
    if (!filteredResults) return [];
    const map = new Map<string, MarkerTrend>();
    for (const r of filteredResults) {
      for (const m of r.markers) {
        const existing = map.get(m.code);
        const point = {
          date: formatDate(r.takenAt || r.createdAt),
          value: m.value,
          flag: m.flag,
        };
        if (existing) {
          existing.points.push(point);
        } else {
          map.set(m.code, {
            code: m.code,
            nameUz: m.nameUz,
            unit: m.unit,
            refLow: m.refLow,
            refHigh: m.refHigh,
            points: [point],
            latestValue: m.value,
            latestFlag: m.flag,
          });
        }
      }
    }
    // Update latest value/flag from last point
    for (const t of map.values()) {
      const last = t.points[t.points.length - 1];
      if (last) {
        t.latestValue = last.value;
        t.latestFlag = last.flag;
      }
    }
    return [...map.values()].filter((t) => t.points.length >= 2);
  }, [filteredResults]);

  const hasEnough = trends.length > 0 || (filteredResults && filteredResults.length >= 2 ? true : false);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <Button variant="ghost" size="sm" onClick={() => setView("cabinet")} className="mb-4">
        <ArrowLeftIcon className="size-4" />
        Kabinet
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <TrendingUpIcon className="size-6 text-primary" />
            Sog'liq tarixi
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ko'rsatkichlar dinamikasi va to'liq taqqoslash jadvali.
          </p>
        </div>

        {/* Date range filter */}
        <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                range === r.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <Card className="mt-6 border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/20">
          <CardContent className="p-4 text-sm text-rose-800 dark:text-rose-300">{error}</CardContent>
        </Card>
      )}

      {results === null && !error && (
        <div className="mt-6 space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      )}

      {results && !hasEnough && (
        <Card className="mt-6 border-dashed">
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <FlaskConicalIcon className="size-10 text-muted-foreground" />
            <p className="text-base font-medium">Tarix uchun yetarli natija yo'q</p>
            <p className="text-sm text-muted-foreground">
              Kamida 2 ta natija kerak. Yangi natija qo'shing va dinamikani kuzating.
            </p>
            <Button onClick={() => setView("result-new")} className="mt-2">
              Yangi natija qo'shish
            </Button>
          </CardContent>
        </Card>
      )}

      {results && hasEnough && (
        <Tabs defaultValue="trends" className="mt-6">
          <TabsList>
            <TabsTrigger value="trends">
              <TrendingUpIcon className="size-4" />
              Trendlar
            </TabsTrigger>
            <TabsTrigger value="table">
              <TableIcon className="size-4" />
              Taqqoslash jadvali
            </TabsTrigger>
          </TabsList>

          {/* Trends */}
          <TabsContent value="trends" className="space-y-4">
            {trends.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                  Tanlangan oraliqda hech bir ko'rsatkich 2+ marta uchramadi. Oraliqni kengaytiring.
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {trends.map((t, idx) => {
                  const values = t.points.map((p) => p.value);
                  const minY = Math.min(...values);
                  const maxY = Math.max(...values);
                  const pad = Math.max((maxY - minY) * 0.2, 1);
                  const yMin = Math.min(minY - pad, t.refLow ?? minY - pad);
                  const yMax = Math.max(maxY + pad, t.refHigh ?? maxY + pad);
                  const fi = FLAG_INFO[t.latestFlag];
                  return (
                    <motion.div
                      key={t.code}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05, duration: 0.25 }}
                    >
                      <Card>
                        <CardHeader>
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <CardTitle className="flex items-center gap-2 text-base">
                                {t.nameUz}
                                <span className="text-xs font-normal text-muted-foreground">({t.code})</span>
                              </CardTitle>
                              <CardDescription className="mt-1">
                                {t.points.length} ta o'lchov • birlik: {t.unit}
                              </CardDescription>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <span className={`size-2 rounded-full ${fi.dotClass}`} aria-hidden />
                                <span className="text-lg font-bold tabular-nums">{t.latestValue}</span>
                                <span className="text-xs text-muted-foreground">{t.unit}</span>
                              </div>
                              <Badge variant="outline" className={`mt-1 text-xs ${fi.badgeClass}`}>
                                {fi.emoji} {fi.label}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="h-52 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart
                                data={t.points}
                                margin={{ top: 6, right: 12, left: -8, bottom: 0 }}
                              >
                                {t.refLow != null && t.refHigh != null && (
                                  <ReferenceArea
                                    y1={t.refLow}
                                    y2={t.refHigh}
                                    fill="oklch(0.62 0.15 155 / 0.14)"
                                    stroke="none"
                                    ifOverflow="extendDomain"
                                  />
                                )}
                                <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="oklch(0.5 0.02 190)" />
                                <YAxis
                                  tick={{ fontSize: 11 }}
                                  stroke="oklch(0.5 0.02 190)"
                                  domain={[yMin, yMax]}
                                  width={44}
                                />
                                <Tooltip
                                  contentStyle={{
                                    fontSize: 12,
                                    borderRadius: 8,
                                    border: "1px solid var(--border)",
                                  }}
                                  formatter={(v: number) => [`${v} ${t.unit}`, "Qiymat"]}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="value"
                                  stroke="oklch(0.45 0.09 190)"
                                  strokeWidth={2.5}
                                  dot={{ r: 4, fill: "oklch(0.45 0.09 190)" }}
                                  activeDot={{ r: 6 }}
                                  isAnimationActive
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                          {t.refLow != null && t.refHigh != null && (
                            <p className="mt-2 text-xs text-muted-foreground">
                              <span className="mr-2 inline-block h-2 w-3 align-middle rounded-sm bg-emerald-400/40" />
                              Yashil zona — norma: {t.refLow} – {t.refHigh} {t.unit}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Comparison table */}
          <TabsContent value="table">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Natijalar taqqoslamasi</CardTitle>
                <CardDescription>
                  Har bir natija alohida qator, ko'rsatkichlar ustunlar bo'yicha. Ranglar holatni bildiradi.
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="sticky left-0 z-10 bg-card p-2 text-left font-medium">Sana</th>
                      {(filteredResults || [])
                        .flatMap((r) => r.markers.map((m) => m.code))
                        .filter((c, i, arr) => arr.indexOf(c) === i)
                        .map((code) => {
                          const any = (filteredResults || [])
                            .flatMap((r) => r.markers)
                            .find((m) => m.code === code);
                          return (
                            <th key={code} className="p-2 text-center font-medium" title={any?.nameUz}>
                              {code}
                              <div className="text-[10px] font-normal text-muted-foreground">{any?.unit}</div>
                            </th>
                          );
                        })}
                    </tr>
                  </thead>
                  <tbody>
                    {(filteredResults || []).map((r) => (
                      <tr key={r.id} className="border-b last:border-0">
                        <td className="sticky left-0 z-10 bg-card p-2 font-medium whitespace-nowrap">
                          {formatDate(r.takenAt || r.createdAt)}
                        </td>
                        {(filteredResults || [])
                          .flatMap((r2) => r2.markers.map((m) => m.code))
                          .filter((c, i, arr) => arr.indexOf(c) === i)
                          .map((code) => {
                            const m: MarkerView | undefined = r.markers.find((x) => x.code === code);
                            return (
                              <td key={code} className="p-1 text-center">
                                {m ? (
                                  <span
                                    className={`inline-flex min-w-16 flex-col items-center rounded-md px-2 py-1 text-xs font-medium ${FLAG_CELL_CLASS[m.flag]}`}
                                    title={`Norma: ${m.refRangeLabel}`}
                                  >
                                    <span className="tabular-nums">{m.value}</span>
                                  </span>
                                ) : (
                                  <span className="text-xs text-muted-foreground">—</span>
                                )}
                              </td>
                            );
                          })}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Legend */}
                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  {(["GREEN", "YELLOW", "RED", "GREY"] as Flag[]).map((f) => (
                    <span key={f} className="inline-flex items-center gap-1.5">
                      <span className={`size-2.5 rounded-full ${FLAG_INFO[f].dotClass}`} />
                      {FLAG_INFO[f].label}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
