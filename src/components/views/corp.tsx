"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Building2,
  Users,
  FileText,
  CheckCircle2,
  Info,
  ShieldCheck,
  AlertTriangle,
  HeartPulse,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FLAG_INFO, type Flag } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CorpDashboard {
  totalUsers: number;
  totalResults: number;
  checkedInPercent: number;
  flagDistribution: Record<Flag, number>;
  topCategories: Array<{ category: string; count: number }>;
  insights?: {
    greenCount: number;
    yellowCount: number;
    redCount: number;
  };
}

const FLAG_COLORS: Record<Flag, string> = {
  GREEN: "#15803d",
  YELLOW: "#b45309",
  RED: "#9f1239",
  GREY: "#64748b",
};

const FLAG_LABELS: Record<Flag, string> = {
  GREEN: "Norma",
  YELLOW: "E'tibor",
  RED: "Muhim",
  GREY: "Qo'shimcha",
};

const CATEGORY_LABELS: Record<string, string> = {
  A: "Aniq (A)",
  B: "Xavf (B)",
  C: "Qo'shimcha (C)",
  D: "Aniqlanmaydi (D)",
};

function StatCard({
  label,
  value,
  suffix,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  suffix?: string;
  icon: typeof Users;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold mt-1">
            {value}
            {suffix && <span className="text-sm text-muted-foreground ml-1">{suffix}</span>}
          </p>
        </div>
        <div className="rounded-lg p-2 bg-primary/10 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </div>
    </Card>
  );
}

export default function CorpView() {
  const [data, setData] = useState<CorpDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.get<CorpDashboard>("/api/corp/dashboard");
      setData(d);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Dashboard yuklanmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pieData = useMemo(() => {
    if (!data) return [];
    return (Object.keys(data.flagDistribution) as Flag[]).map((k) => ({
      name: FLAG_LABELS[k],
      key: k,
      value: data.flagDistribution[k] ?? 0,
    }));
  }, [data]);

  const categoryData = useMemo(() => {
    if (!data) return [];
    return data.topCategories.map((c) => ({
      name: CATEGORY_LABELS[c.category] ?? c.category,
      count: c.count,
    }));
  }, [data]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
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

  const green = data.insights?.greenCount ?? data.flagDistribution.GREEN ?? 0;
  const yellow = data.insights?.yellowCount ?? data.flagDistribution.YELLOW ?? 0;
  const red = data.insights?.redCount ?? data.flagDistribution.RED ?? 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Building2 className="size-6 text-primary" aria-hidden="true" />
            Korxona sog&apos;liq dashboardi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Anonim agregat ma&apos;lumotlar — shaxsiy ma&apos;lumotlar ko&apos;rsatilmaydi.
          </p>
        </div>
        <Button variant="outline">
          <Users className="size-4" />
          Yangi tekshiruv boshlash
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <StatCard label="Jami xodimlar" value={data.totalUsers} icon={Users} />
        <StatCard label="Natijalar soni" value={data.totalResults} icon={FileText} />
        <StatCard
          label="Tekshiruvdan o'tgan"
          value={data.checkedInPercent}
          suffix="%"
          icon={CheckCircle2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <HeartPulse className="size-4 text-primary" aria-hidden="true" />
                Holat taqsimoti
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pieData.every((d) => d.value === 0) ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Hozircha ma&apos;lumot yo&apos;q.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="value"
                        nameKey="name"
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.key} fill={FLAG_COLORS[entry.key]} />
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
                      <Legend
                        iconType="circle"
                        wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.05 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Toifa taqsimoti</CardTitle>
            </CardHeader>
            <CardContent>
              {categoryData.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Hozircha ma&apos;lumot yo&apos;q.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        className="text-muted-foreground"
                      />
                      <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#0f766e" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Insightlar (anonim)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/20 dark:border-emerald-800 p-4">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                <span className={cn("size-2.5 rounded-full", FLAG_INFO.GREEN.dotClass)} />
                <span className="text-sm font-medium">Norma chegarasida</span>
              </div>
              <p className="text-3xl font-bold mt-2 text-emerald-700 dark:text-emerald-300">{green}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Xodimlar norma chegarasida natija oldi.
              </p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 dark:border-amber-800 p-4">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                <span className={cn("size-2.5 rounded-full", FLAG_INFO.YELLOW.dotClass)} />
                <span className="text-sm font-medium">E'tibor kerak</span>
              </div>
              <p className="text-3xl font-bold mt-2 text-amber-700 dark:text-amber-300">{yellow}</p>
              <p className="text-xs text-muted-foreground mt-1">
                E&apos;tibor talab qiluvchi ko'rsatkichlar aniqlandi.
              </p>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50/60 dark:bg-rose-950/20 dark:border-rose-800 p-4">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300">
                <span className={cn("size-2.5 rounded-full", FLAG_INFO.RED.dotClass)} />
                <span className="text-sm font-medium">Shifokorga yo'naltirildi</span>
              </div>
              <p className="text-3xl font-bold mt-2 text-rose-700 dark:text-rose-300">{red}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Shifokor ko&apos;rigiga yo&apos;naltirildi.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/40 rounded-lg p-3">
        <ShieldCheck className="size-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
        <p>
          <strong>Maxfiylik:</strong> Bu anonim agregat. Shaxsiy ma&apos;lumotlar (F.I.O, telefon,
          aniq qiymatlar) ko&apos;rsatilmaydi. Har bir xodim o&apos;z natijasini shaxsan ko&apos;radi.
        </p>
      </div>

      <div className="flex items-start gap-2 text-xs text-muted-foreground bg-amber-50 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-800 rounded-lg p-3">
        <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
        <p>
          <strong>Eslatma:</strong> Bu tashxis emas. Ma&apos;lumotlar profilaktika va
          sog&apos;liqni kuzatish uchun. Aniq maslahat uchun shifokorga murojaat qiling.
        </p>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="flex items-start gap-3 p-4">
          <Info className="size-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-primary">Xodimlarni qo&apos;shish</p>
            <p className="text-xs text-muted-foreground mt-1">
              Yangi xodimlarni taklifnoma havolasi orqali qo&apos;shing. Har bir xodil avtomatik
              hisob yaratadi va o&apos;z natijalarini ko&apos;ra oladi.
            </p>
            <Button size="sm" variant="outline" className="mt-2">
              Taklifnoma yaratish
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
