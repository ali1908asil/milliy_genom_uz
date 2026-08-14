"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Activity,
  Plus,
  Users,
  FileText,
  Calendar,
  Repeat,
  Loader2,
  Trash2,
  X,
  FlaskConical,
  Info,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateTime, formatDate } from "@/lib/config";
import { FLAG_INFO, type Flag } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TopMarker {
  code: string;
  nameUz: string;
  count: number;
}

interface LabDashboard {
  totalPatients: number;
  totalResults: number;
  results30d: number;
  topMarkers: TopMarker[];
  retention: number;
  recentResults?: Array<{
    id: string;
    patientName: string;
    takenAt: string | null;
    createdAt: string;
    markersCount: number;
    flags: Flag[];
    status: string;
  }>;
}

interface KbEntryLite {
  key: string;
  nameUz: string;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  category: string;
}

interface MarkerRow {
  code: string;
  nameUz: string;
  value: string;
  unit: string;
  refLow: string;
  refHigh: string;
}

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

const CHART_COLORS = [
  "#0f766e",
  "#15803d",
  "#b45309",
  "#9f1239",
  "#475569",
  "#0e7490",
  "#a16207",
];

function NewResultDialog({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmitted: () => void;
}) {
  const [kb, setKb] = useState<KbEntryLite[]>([]);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("+998");
  const [takenAt, setTakenAt] = useState("");
  const [rows, setRows] = useState<MarkerRow[]>([
    { code: "", nameUz: "", value: "", unit: "", refLow: "", refHigh: "" },
  ]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && kb.length === 0) {
      api
        .get<{ entries: KbEntryLite[] }>("/api/kb")
        .then((d) => setKb(d.entries ?? []))
        .catch(() => toast.error("Bilim bazasini yuklab bo'lmadi."));
    }
  }, [open, kb.length]);

  const addRow = () =>
    setRows((r) => [
      ...r,
      { code: "", nameUz: "", value: "", unit: "", refLow: "", refHigh: "" },
    ]);

  const removeRow = (idx: number) => setRows((r) => r.filter((_, i) => i !== idx));

  const updateRow = (idx: number, patch: Partial<MarkerRow>) =>
    setRows((r) => r.map((row, i) => (i === idx ? { ...row, ...patch } : row)));

  const pickKb = (idx: number, key: string) => {
    const entry = kb.find((e) => e.key === key);
    if (!entry) return;
    updateRow(idx, {
      code: entry.key,
      nameUz: entry.nameUz,
      unit: entry.unit,
      refLow: entry.refLow?.toString() ?? "",
      refHigh: entry.refHigh?.toString() ?? "",
    });
  };

  const reset = () => {
    setPatientName("");
    setPatientPhone("+998");
    setTakenAt("");
    setRows([{ code: "", nameUz: "", value: "", unit: "", refLow: "", refHigh: "" }]);
  };

  const handleSubmit = async () => {
    if (patientName.trim().length < 2) {
      toast.error("Bemor ismini kiriting.");
      return;
    }
    if (!/^\+998\d{9}$/.test(patientPhone)) {
      toast.error("Telefon +998XXXXXXXXX formatida bo'lishi kerak.");
      return;
    }
    const cleaned = rows.filter((r) => r.code && r.nameUz && r.value);
    if (cleaned.length === 0) {
      toast.error("Kamida bitta to'liq ko'rsatkich kerak.");
      return;
    }
    setSaving(true);
    try {
      const markers = cleaned.map((r) => ({
        code: r.code,
        nameUz: r.nameUz,
        value: Number(r.value),
        unit: r.unit,
        refLow: r.refLow ? Number(r.refLow) : null,
        refHigh: r.refHigh ? Number(r.refHigh) : null,
      }));
      await api.post("/api/lab/results", {
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        takenAt: takenAt ? new Date(takenAt).toISOString() : "",
        markers,
      });
      toast.success(
        "✅ Bemor natijasi qo'shildi va sharhlandi. Bemor havolani oladi."
      );
      reset();
      onOpenChange(false);
      onSubmitted();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Saqlash xatosi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto scroll-mg">
        <DialogHeader>
          <DialogTitle>Yangi bemor natijasi</DialogTitle>
          <DialogDescription>
            Bemor ma&apos;lumotlari va ko'rsatkichlarini kiriting. AI avtomatik sharhlaydi.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5 sm:col-span-1">
            <Label htmlFor="pat-name">Bemor ismi</Label>
            <Input
              id="pat-name"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="F.I.O"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-1">
            <Label htmlFor="pat-phone">Telefon</Label>
            <Input
              id="pat-phone"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder="+998901234567"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-1">
            <Label htmlFor="pat-date">Tahlil sanasi</Label>
            <Input
              id="pat-date"
              type="datetime-local"
              value={takenAt}
              onChange={(e) => setTakenAt(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Ko'rsatkichlar ({rows.length})</Label>
            <Button size="sm" variant="outline" onClick={addRow}>
              <Plus className="size-3.5" /> Qo'shish
            </Button>
          </div>
          <div className="space-y-2 max-h-[40vh] overflow-y-auto scroll-mg pr-1">
            {rows.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end rounded-lg border p-2"
              >
                <div className="sm:col-span-3 space-y-1">
                  <Label className="text-xs">Ko'rsatkich</Label>
                  <Select
                    value={row.code}
                    onValueChange={(v) => pickKb(idx, v)}
                  >
                    <SelectTrigger className="w-full h-8 text-xs">
                      <SelectValue placeholder="Tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                      {kb.map((e) => (
                        <SelectItem key={e.key} value={e.key}>
                          {e.key} — {e.nameUz}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <Label className="text-xs">Nomi (UZ)</Label>
                  <Input
                    className="h-8 text-xs"
                    value={row.nameUz}
                    onChange={(e) => updateRow(idx, { nameUz: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Qiymat</Label>
                  <Input
                    className="h-8 text-xs"
                    type="number"
                    value={row.value}
                    onChange={(e) => updateRow(idx, { value: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Birlik</Label>
                  <Input
                    className="h-8 text-xs"
                    value={row.unit}
                    onChange={(e) => updateRow(idx, { unit: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-1 space-y-1">
                  <Label className="text-xs">Ref past</Label>
                  <Input
                    className="h-8 text-xs"
                    type="number"
                    value={row.refLow}
                    onChange={(e) => updateRow(idx, { refLow: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-1 flex items-center justify-end">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    onClick={() => removeRow(idx)}
                    aria-label="Qatorni o'chirish"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Bekor qilish
          </Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            Saqlash va sharhlash
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function LabView() {
  const [data, setData] = useState<LabDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.get<LabDashboard>("/api/lab/dashboard");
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

  const chartData = useMemo(
    () => (data?.topMarkers ?? []).slice(0, 8).map((m) => ({ name: m.code, count: m.count, label: m.nameUz })),
    [data]
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FlaskConical className="size-6 text-primary" aria-hidden="true" />
            Laboratoriya kabineti
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Bemorlar sizning brendingizda natija ko&apos;rishadi.
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="bg-primary">
          <Plus className="size-4" />
          Yangi bemor natijasi
        </Button>
      </header>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : error ? (
        <Card className="p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={load}>
            Qayta urinish
          </Button>
        </Card>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Jami bemorlar" value={data.totalPatients} icon={Users} />
            <StatCard label="Jami natijalar" value={data.totalResults} icon={FileText} />
            <StatCard label="Oxirgi 30 kun" value={data.results30d} icon={Calendar} />
            <StatCard
              label="Qaytish (retention)"
              value={data.retention}
              suffix="%"
              icon={Repeat}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="size-4 text-primary" aria-hidden="true" />
                  Top ko'rsatkichlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Hozircha ma&apos;lumot yo&apos;q.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 12 }}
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
                          formatter={(v: number) => [`${v} marta`, "Soni"]}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {chartData.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Retention</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-primary">{data.retention}%</span>
                  <span className="text-sm text-muted-foreground">qaytish</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Bemorlarning qayta tahlil o&apos;tkazish darajasi. Yuqori retention —
                  sodiqlik ko&apos;rsatkichi.
                </p>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs">
                    💡 <strong>Maslahat:</strong> Bemorlarga eslatma xabarlari yuborish orqali
                    retentionni oshiring.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">So'nggi natijalar</CardTitle>
            </CardHeader>
            <CardContent>
              {data.recentResults && data.recentResults.length > 0 ? (
                <div className="max-h-96 overflow-y-auto scroll-mg -mx-2">
                  <table className="w-full text-sm">
                    <thead className="text-xs text-muted-foreground sticky top-0 bg-background">
                      <tr>
                        <th className="text-left p-2">Bemor</th>
                        <th className="text-left p-2">Sana</th>
                        <th className="text-left p-2">Ko'rsatkichlar</th>
                        <th className="text-left p-2">Holat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentResults.map((r) => (
                        <tr key={r.id} className="border-b last:border-0">
                          <td className="p-2 font-medium">{r.patientName}</td>
                          <td className="p-2 text-muted-foreground">
                            {r.takenAt ? formatDate(r.takenAt) : formatDateTime(r.createdAt)}
                          </td>
                          <td className="p-2">
                            <span className="inline-flex items-center gap-1">
                              {r.markersCount}
                              <span className="flex gap-0.5 ml-1">
                                {Array.from(new Set(r.flags)).map((f) => (
                                  <span
                                    key={f}
                                    className={cn(
                                      "size-2 rounded-full",
                                      FLAG_INFO[f as Flag].dotClass
                                    )}
                                    title={FLAG_INFO[f as Flag].label}
                                  />
                                ))}
                              </span>
                            </span>
                          </td>
                          <td className="p-2">
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                              {r.status === "INTERPRETED" ? "Sharhlangan" : r.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-6">
                  Hozircha natijalar yo&apos;q. Birinchi bemor natijasini qo&apos;shing.
                </p>
              )}
            </CardContent>
          </Card>

          <div className="flex items-start gap-2 text-xs text-muted-foreground bg-primary/5 border border-primary/20 rounded-lg p-3">
            <Info className="size-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
            <p>
              Bemorlar natijalarni sizning brendingizda, sodda o&apos;zbek tilida ko&apos;rishadi.
              Har bir natija avtomatik sharhlanadi va B-toifa bo&apos;lsa shifokor auditiga yuboriladi.
            </p>
          </div>
        </>
      ) : null}

      <NewResultDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmitted={load}
      />
    </div>
  );
}
