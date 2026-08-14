"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Target,
  TrendingUp,
  Wallet,
  Microscope,
  Users,
  ShieldAlert,
  AlertTriangle,
  Activity,
  CheckCircle2,
  FlaskConical,
  Building2,
  Stethoscope,
  UserCog,
  Clock,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import { formatUzs } from "@/lib/config";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

// Matches the actual /api/admin/kpi response shape
interface KpiData {
  kpis: {
    usersByRole: Record<string, number>;
    totalUsers: number;
    totalResults: number;
    totalInterpretations: number;
    bCategoryResults: number;
    paidSumUzs: number;
    auditStats: Record<string, number>;
    guardrailBlocks: number;
    conversionRate: number;
    retentionRate: number;
    recentSignups7d: number;
    premiumUsers: number;
  };
  timeseries: {
    signups: Array<{ date: string; count: number }>;
    results: Array<{ date: string; count: number }>;
  };
}

interface MockStatus {
  sms: boolean;
  llm: boolean;
  storage: boolean;
  ocr: boolean;
  payme: boolean;
  click: boolean;
  telegram: boolean;
}

const ROLE_COLORS: Record<Role, string> = {
  USER: "#0f766e",
  DOCTOR: "#b45309",
  LAB: "#15803d",
  CORP: "#9f1239",
  ADMIN: "#475569",
};

const ROLE_ICONS: Record<Role, typeof UserCog> = {
  USER: Users,
  DOCTOR: Stethoscope,
  LAB: FlaskConical,
  CORP: Building2,
  ADMIN: UserCog,
};

const ROLE_LABELS_LOCAL: Record<Role, string> = {
  USER: "Foydalanuvchi",
  DOCTOR: "Shifokor",
  LAB: "Laboratoriya",
  CORP: "Korxona",
  ADMIN: "Admin",
};

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  icon: typeof Target;
  tone?: "default" | "emerald" | "gold" | "rose";
}) {
  const toneClass =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
      : tone === "gold"
        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
        : tone === "rose"
          ? "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
          : "bg-primary/10 text-primary";
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </div>
        <div className={cn("rounded-lg p-2", toneClass)}>
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </div>
    </Card>
  );
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function AdminKpiView() {
  const [data, setData] = useState<KpiData | null>(null);
  const [mock, setMock] = useState<MockStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<"7" | "30" | "90">("7");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [kpiData, mockData] = await Promise.all([
        api.get<KpiData>("/api/admin/kpi"),
        api.get<MockStatus>("/api/mock-status"),
      ]);
      setData(kpiData);
      setMock(mockData);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "KPI dashboard yuklanmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const signupsData = useMemo(() => {
    if (!data) return [];
    return data.timeseries.signups.map((p) => ({ date: formatDateShort(p.date), count: p.count }));
  }, [data]);

  const resultsData = useMemo(() => {
    if (!data) return [];
    return data.timeseries.results.map((p) => ({ date: formatDateShort(p.date), count: p.count }));
  }, [data]);

  const roleData = useMemo(() => {
    if (!data) return [];
    return (Object.keys(data.kpis.usersByRole) as Role[]).map((r) => ({
      name: ROLE_LABELS_LOCAL[r] ?? r,
      key: r,
      value: data.kpis.usersByRole[r] ?? 0,
    }));
  }, [data]);

  // Derived values mapped from API response
  const auditPending = data?.kpis.auditStats?.PENDING ?? 0;
  const auditOk = data?.kpis.auditStats?.OK ?? 0;
  const auditNeedsFix = data?.kpis.auditStats?.NEEDS_FIX ?? 0;
  const auditTotal = auditPending + auditOk + auditNeedsFix;
  const aiQuality =
    auditTotal > 0 ? Math.round((auditOk / auditTotal) * 100) : 0;
  const retentionPct = data ? Math.round(data.kpis.retentionRate * 100) : 0;
  const conversionPct = data ? Math.round(data.kpis.conversionRate * 100) : 0;

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm text-destructive">{error ?? "Ma'lumot topilmadi."}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={load}>
          Qayta urinish
        </Button>
      </Card>
    );
  }

  const mockFlags = mock
    ? Object.entries(mock).filter(([, v]) => v).map(([k]) => k.toUpperCase())
    : [];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <LayoutDashboard className="size-6 text-primary" aria-hidden="true" />
            Administrator KPI dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Platforma holati real vaqtda. Period: {period} kun.
          </p>
        </div>
        <ToggleGroup
          type="single"
          value={period}
          onValueChange={(v) => v && setPeriod(v as "7" | "30" | "90")}
          className="rounded-lg border bg-background"
        >
          <ToggleGroupItem value="7" className="text-xs px-3">7 kun</ToggleGroupItem>
          <ToggleGroupItem value="30" className="text-xs px-3">30 kun</ToggleGroupItem>
          <ToggleGroupItem value="90" className="text-xs px-3">90 kun</ToggleGroupItem>
        </ToggleGroup>
      </header>

      {mockFlags.length > 0 && (
        <div className="flex items-start gap-2 text-xs rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-3">
          <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
          <p>
            <strong>MOCK rejim:</strong> {mockFlags.join(", ")} — test ma&apos;lumotlari.
            Ishlab chiqarishda haqiqiy integratsiyalar sozlanadi.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KpiCard
          label="🎯 30-kun qaytish"
          value={`${retentionPct}%`}
          sub="1+ natijali foydalanuvchilar"
          icon={Target}
          tone="emerald"
        />
        <KpiCard
          label="📈 Konversiya"
          value={`${conversionPct}%`}
          sub="FREE → PREMIUM"
          icon={TrendingUp}
          tone="default"
        />
        <KpiCard
          label="💰 Daromad"
          value={formatUzs(data.kpis.paidSumUzs)}
          sub="To'langan (MRR proxy)"
          icon={Wallet}
          tone="gold"
        />
        <KpiCard
          label="🔬 AI sifati"
          value={`${aiQuality}%`}
          sub="Audit OK ulushi"
          icon={Microscope}
          tone="default"
        />
      </div>

      <Card className="bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
        <CardContent className="p-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-primary uppercase tracking-wide">
                23andMe muammosining yechimi
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                Retention benchmarki — foydalanuvchilar bir martalik tahlildan keyin ham qoladi.
                Qaytish darajasi sog&apos;liq ma&apos;lumotini qadrlash ko&apos;rsatkichidir.
              </p>
            </div>
            <div className="flex gap-6 text-center">
              <div>
                <p className="text-3xl font-bold text-primary">{retentionPct}%</p>
                <p className="text-xs text-muted-foreground">30 kun</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-muted-foreground">—</p>
                <p className="text-xs text-muted-foreground">90 kun</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" aria-hidden="true" />
              Ro&apos;yxatdan o&apos;tishlar ({period} kun)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {signupsData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Hozircha ma&apos;lumot yo&apos;q.
              </p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={signupsData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="grad-signups" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0f766e" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#0f766e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#0f766e"
                      strokeWidth={2}
                      fill="url(#grad-signups)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="size-4 text-primary" aria-hidden="true" />
              Natijalar ({period} kun)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {resultsData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Hozircha ma&apos;lumot yo&apos;q.
              </p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={resultsData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="grad-results" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#b45309" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#b45309" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#b45309"
                      strokeWidth={2}
                      fill="url(#grad-results)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Audit statistikasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-lg border p-3 text-center">
                <Clock className="size-4 mx-auto text-amber-600" aria-hidden="true" />
                <p className="text-2xl font-bold mt-1">{auditPending}</p>
                <p className="text-xs text-muted-foreground">Kutilmoqda</p>
              </div>
              <div className="rounded-lg border p-3 text-center">
                <CheckCircle2 className="size-4 mx-auto text-emerald-600" aria-hidden="true" />
                <p className="text-2xl font-bold mt-1">{auditOk}</p>
                <p className="text-xs text-muted-foreground">Tasdiqlangan</p>
              </div>
              <div className="rounded-lg border p-3 text-center">
                <AlertTriangle className="size-4 mx-auto text-rose-600" aria-hidden="true" />
                <p className="text-2xl font-bold mt-1">{auditNeedsFix}</p>
                <p className="text-xs text-muted-foreground">Tuzatish</p>
              </div>
              <div className="rounded-lg border p-3 text-center">
                <ShieldAlert className="size-4 mx-auto text-primary" aria-hidden="true" />
                <p className="text-2xl font-bold mt-1">{data.kpis.guardrailBlocks}</p>
                <p className="text-xs text-muted-foreground">Guardrail bloklar</p>
              </div>
            </div>
            <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/40 rounded p-2">
              <ShieldAlert className="size-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Guardrail — AI javoblarini filtrlash tizimi. Bloklar soni tizim ishini bildiradi.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="size-4 text-primary" aria-hidden="true" />
              Foydalanuvchilar rolagi bo&apos;yicha
            </CardTitle>
          </CardHeader>
          <CardContent>
            {roleData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Hozircha ma&apos;lumot yo&apos;q.
              </p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roleData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      nameKey="name"
                    >
                      {roleData.map((entry) => (
                        <Cell key={entry.key} fill={ROLE_COLORS[entry.key as Role] ?? "#475569"} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Microscope className="size-4 text-amber-600" aria-hidden="true" />
            B-toifa yuklashi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border bg-amber-50/50 dark:bg-amber-950/10 p-3">
              <p className="text-xs text-muted-foreground">Shifokor auditini talab qiluvchi natijalar</p>
              <p className="text-3xl font-bold text-amber-700 dark:text-amber-300 mt-1">
                {data.kpis.bCategoryResults}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Jami natijalar</p>
              <p className="text-3xl font-bold mt-1">{data.kpis.totalResults}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Jami sharhlar</p>
              <p className="text-3xl font-bold mt-1">{data.kpis.totalInterpretations}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-muted/40">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground">
            <strong>Eslatma:</strong> Barcha ma&apos;lumotlar O&apos;zbekiston hududida saqlanadi
            (ZRU-547). Bu tashxis qo&apos;yuvchi vosita emas — profilaktika va navigatsiya platformasi.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
