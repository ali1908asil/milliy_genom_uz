"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  BookOpen,
  Pencil,
  Search,
  Loader2,
  Info,
} from "lucide-react";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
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
import { CATEGORY_INFO, type Category } from "@/lib/types";
import { cn } from "@/lib/utils";

// Shape of KB entries returned by /api/kb
interface KbEntry {
  key: string;
  nameUz: string;
  nameRu: string;
  category: Category;
  refLow: number | null;
  refHigh: number | null;
  unit: string;
  explainUz: string;
  explainRu: string;
  lowMeansUz?: string | null;
  highMeansUz?: string | null;
  nextStepUz?: string | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  isActive: boolean;
}

interface KbResponse {
  entries: KbEntry[];
}

function CategoryBadge({ category }: { category: Category }) {
  const info = CATEGORY_INFO[category];
  const colorClass: Record<Category, string> = {
    A: "text-emerald-700 dark:text-emerald-300",
    B: "text-amber-700 dark:text-amber-300",
    C: "text-slate-600 dark:text-slate-300",
    D: "text-slate-600 dark:text-slate-400",
  };
  return (
    <Badge variant="outline" className={cn("font-medium", colorClass[category])}>
      {category} — {info.label}
    </Badge>
  );
}

function refRangeLabel(entry: KbEntry): string {
  if (entry.refLow == null && entry.refHigh == null) return "—";
  if (entry.refLow != null && entry.refHigh != null)
    return `${entry.refLow} – ${entry.refHigh} ${entry.unit}`;
  if (entry.refLow != null) return `≥ ${entry.refLow} ${entry.unit}`;
  return `≤ ${entry.refHigh} ${entry.unit}`;
}

function EditDialog({
  entry,
  open,
  onOpenChange,
  onSaved,
}: {
  entry: KbEntry | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<KbEntry | null>(entry);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(entry);
  }, [entry]);

  if (!form) return null;

  const update = <K extends keyof KbEntry>(key: K, value: KbEntry[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await api.put(`/api/kb/${form.key}`, {
        key: form.key,
        nameUz: form.nameUz,
        nameRu: form.nameRu,
        category: form.category,
        refLow: form.refLow,
        refHigh: form.refHigh,
        unit: form.unit,
        explainUz: form.explainUz,
        explainRu: form.explainRu,
        lowMeansUz: form.lowMeansUz ?? "",
        highMeansUz: form.highMeansUz ?? "",
        nextStepUz: form.nextStepUz ?? "",
      });
      toast.success("✅ Bilim bazasi yangilandi.");
      onOpenChange(false);
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Saqlash xatosi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto scroll-mg">
        <DialogHeader>
          <DialogTitle>Tahrirlash: {form.nameUz}</DialogTitle>
          <DialogDescription>
            Kalit: <code className="font-mono">{form.key}</code> — o&apos;zgartirib bo&apos;lmaydi.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="kb-nameUz">Nomi (UZ)</Label>
            <Input
              id="kb-nameUz"
              value={form.nameUz}
              onChange={(e) => update("nameUz", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="kb-nameRu">Nomi (RU)</Label>
            <Input
              id="kb-nameRu"
              value={form.nameRu}
              onChange={(e) => update("nameRu", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Toifa</Label>
            <Select
              value={form.category}
              onValueChange={(v) => update("category", v as Category)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Toifa" />
              </SelectTrigger>
              <SelectContent>
                {(["A", "B", "C", "D"] as Category[]).map((c) => (
                  <SelectItem key={c} value={c}>
                    {c} — {CATEGORY_INFO[c].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="kb-unit">Birlik</Label>
            <Input
              id="kb-unit"
              value={form.unit}
              onChange={(e) => update("unit", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="kb-refLow">Ref past</Label>
            <Input
              id="kb-refLow"
              type="number"
              value={form.refLow ?? ""}
              onChange={(e) =>
                update("refLow", e.target.value === "" ? null : Number(e.target.value))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="kb-refHigh">Ref yuqori</Label>
            <Input
              id="kb-refHigh"
              type="number"
              value={form.refHigh ?? ""}
              onChange={(e) =>
                update("refHigh", e.target.value === "" ? null : Number(e.target.value))
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="kb-explainUz">Tushuntirish (UZ)</Label>
          <Textarea
            id="kb-explainUz"
            rows={3}
            value={form.explainUz}
            onChange={(e) => update("explainUz", e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="kb-explainRu">Tushuntirish (RU)</Label>
          <Textarea
            id="kb-explainRu"
            rows={3}
            value={form.explainRu}
            onChange={(e) => update("explainRu", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="kb-lowMeans">Past bo'lsa (UZ)</Label>
            <Textarea
              id="kb-lowMeans"
              rows={2}
              value={form.lowMeansUz ?? ""}
              onChange={(e) => update("lowMeansUz", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="kb-highMeans">Yuqori bo'lsa (UZ)</Label>
            <Textarea
              id="kb-highMeans"
              rows={2}
              value={form.highMeansUz ?? ""}
              onChange={(e) => update("highMeansUz", e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="kb-nextStep">Keyingi qadam (UZ)</Label>
          <Input
            id="kb-nextStep"
            value={form.nextStepUz ?? ""}
            onChange={(e) => update("nextStepUz", e.target.value)}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Bekor qilish
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : null}
            Saqlash
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function DoctorKbView() {
  const [entries, setEntries] = useState<KbEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<KbEntry | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<KbResponse>("/api/kb");
      setEntries(data.entries ?? []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Bilim bazasini yuklab bo'lmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = entries.filter(
    (e) =>
      e.key.toLowerCase().includes(query.toLowerCase()) ||
      e.nameUz.toLowerCase().includes(query.toLowerCase()) ||
      e.nameRu.toLowerCase().includes(query.toLowerCase())
  );

  const openEdit = (entry: KbEntry) => {
    setEditing(entry);
    setEditOpen(true);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BookOpen className="size-6 text-primary" aria-hidden="true" />
            Bilim bazasini ko&apos;rib chiqish
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI manbai. Tahrir qiling — o&apos;zgartirishlar keyingi audit tsiklda aks etadi.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Ko'rsatkich qidirish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
            aria-label="Bilim bazasida qidirish"
          />
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="mt-2 h-4 w-3/4" />
              <Skeleton className="mt-2 h-8 w-32" />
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
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[700px] overflow-y-auto scroll-mg pr-1">
            {filtered.map((entry, i) => (
              <motion.div
                key={entry.key}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15, delay: Math.min(i * 0.02, 0.2) }}
              >
                <Card className="h-full">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base flex items-center gap-2">
                          <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                            {entry.key}
                          </code>
                          {entry.nameUz}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">{entry.nameRu}</p>
                      </div>
                      <CategoryBadge category={entry.category} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant="outline" className="bg-muted/50">
                        Ref: {refRangeLabel(entry)}
                      </Badge>
                      {entry.approvedAt ? (
                        <Badge
                          variant="outline"
                          className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                        >
                          ✅ Tasdiqlangan
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800"
                        >
                          ⏳ Kutilmoqda
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{entry.explainUz}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => openEdit(entry)}
                    >
                      <Pencil className="size-3.5" />
                      Tahrirlash
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/40 rounded-lg p-3">
            <Info className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              O&apos;zgartirishlar keyingi audit tsiklda aks etadi. Yangi AI javoblari yangilangan
              matndan foydalanadi.
            </p>
          </div>
        </>
      )}

      <EditDialog
        entry={editing}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={load}
      />
    </div>
  );
}
