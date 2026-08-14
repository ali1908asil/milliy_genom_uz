"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Search,
  Loader2,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CATEGORY_INFO, type Category } from "@/lib/types";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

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

function refRangeLabel(entry: KbEntry): string {
  if (entry.refLow == null && entry.refHigh == null) return "—";
  if (entry.refLow != null && entry.refHigh != null)
    return `${entry.refLow} – ${entry.refHigh} ${entry.unit}`;
  if (entry.refLow != null) return `≥ ${entry.refLow} ${entry.unit}`;
  return `≤ ${entry.refHigh} ${entry.unit}`;
}

const CATEGORY_BADGE: Record<Category, string> = {
  A: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800",
  B: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800",
  C: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  D: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-700",
};

function emptyForm(): KbEntry {
  return {
    key: "",
    nameUz: "",
    nameRu: "",
    category: "A",
    refLow: null,
    refHigh: null,
    unit: "",
    explainUz: "",
    explainRu: "",
    lowMeansUz: "",
    highMeansUz: "",
    nextStepUz: "",
    approvedBy: null,
    approvedAt: null,
    isActive: true,
  };
}

function EntryDialog({
  entry,
  mode,
  open,
  onOpenChange,
  onSaved,
}: {
  entry: KbEntry;
  mode: "create" | "edit";
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<KbEntry>(entry);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(entry);
  }, [entry]);

  const update = <K extends keyof KbEntry>(key: K, value: KbEntry[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    if (!form.key.trim() || !form.nameUz.trim() || !form.nameRu.trim() || !form.unit.trim()) {
      toast.error("Kalit, nomlar (UZ+RU) va birlik majburiy.");
      return;
    }
    if (form.explainUz.trim().length < 5) {
      toast.error("Tushuntirish (UZ) kamida 5 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        key: form.key.trim().toUpperCase(),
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
      };
      if (mode === "create") {
        await api.post("/api/kb", payload);
        toast.success("✅ Yangi ko'rsatkich qo'shildi.");
      } else {
        await api.put(`/api/kb/${form.key}`, payload);
        toast.success("✅ Ko'rsatkich yangilandi.");
      }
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
          <DialogTitle>
            {mode === "create" ? "Yangi ko'rsatkich" : `Tahrirlash: ${entry.nameUz}`}
          </DialogTitle>
          <DialogDescription>
            Bilim bazasi AI manbai. To&apos;g&apos;ri to&apos;ldiring — barcha maydonlar AI javobiga ta&apos;sir qiladi.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="kb-key">Kalit (masalan: HGB, TSH)</Label>
            <Input
              id="kb-key"
              value={form.key}
              onChange={(e) => update("key", e.target.value.toUpperCase())}
              disabled={mode === "edit"}
              placeholder="HGB"
              className="font-mono uppercase"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Toifa</Label>
            <Select
              value={form.category}
              onValueChange={(v) => update("category", v as Category)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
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
            <Label htmlFor="kb-unit">Birlik</Label>
            <Input
              id="kb-unit"
              value={form.unit}
              onChange={(e) => update("unit", e.target.value)}
              placeholder="g/L, mmol/L..."
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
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
            placeholder="Endokrinologga murojaat qiling."
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <Label htmlFor="kb-active" className="text-sm">Faol (AI foydalanadi)</Label>
            <p className="text-xs text-muted-foreground">
              O&apos;chirib qo&apos;yilgan ko&apos;rsatkichlar AI javobiga kirmaydi.
            </p>
          </div>
          <Switch
            id="kb-active"
            checked={form.isActive}
            onCheckedChange={(v) => update("isActive", v)}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Bekor qilish
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            {mode === "create" ? "Yaratish" : "Saqlash"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminKbView() {
  const [entries, setEntries] = useState<KbEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [editing, setEditing] = useState<KbEntry>(emptyForm());
  const [deleteTarget, setDeleteTarget] = useState<KbEntry | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.get<KbResponse>("/api/kb");
      setEntries(d.entries ?? []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Bilim bazasi yuklanmadi.";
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

  const openCreate = () => {
    setEditing(emptyForm());
    setDialogMode("create");
    setDialogOpen(true);
  };

  const openEdit = (entry: KbEntry) => {
    setEditing(entry);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.del(`/api/kb/${deleteTarget.key}`);
      toast.success("✅ Ko'rsatkich o'chirildi.");
      setDeleteTarget(null);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "O'chirish xatosi.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BookOpen className="size-6 text-primary" aria-hidden="true" />
            Bilim bazasi boshqaruvi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Jami: <strong>{entries.length}</strong> ko&apos;rsatkich. AI manbai.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Qidirish..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
              aria-label="Bilim bazasida qidirish"
            />
          </div>
          <Button onClick={openCreate} className="bg-primary shrink-0">
            <Plus className="size-4" />
            Yangi
          </Button>
        </div>
      </header>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : error ? (
        <Card className="p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={load}>
            Qayta urinish
          </Button>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="max-h-[70vh] overflow-auto scroll-mg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-24">Kalit</TableHead>
                    <TableHead className="min-w-40">Nomi</TableHead>
                    <TableHead>Toifa</TableHead>
                    <TableHead className="min-w-32">Ref diapazon</TableHead>
                    <TableHead className="text-center">Faol</TableHead>
                    <TableHead className="text-center">Tasdiq</TableHead>
                    <TableHead className="text-right">Amallar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        Ko&apos;rsatkichlar topilmadi.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((entry) => (
                      <TableRow key={entry.key}>
                        <TableCell>
                          <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                            {entry.key}
                          </code>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{entry.nameUz}</div>
                          <div className="text-xs text-muted-foreground">{entry.nameRu}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("font-medium", CATEGORY_BADGE[entry.category])}>
                            {entry.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {refRangeLabel(entry)}
                        </TableCell>
                        <TableCell className="text-center">
                          {entry.isActive ? (
                            <CheckCircle2 className="size-4 mx-auto text-emerald-600" aria-label="Faol" />
                          ) : (
                            <XCircle className="size-4 mx-auto text-muted-foreground" aria-label="Nofaol" />
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {entry.approvedAt ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-300">
                              <CheckCircle2 className="size-3.5" /> Tasdiqlangan
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-300">
                              <Clock3 className="size-3.5" /> Kutilmoqda
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-8"
                              onClick={() => openEdit(entry)}
                              aria-label="Tahrirlash"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-8 text-muted-foreground hover:text-destructive"
                              onClick={() => setDeleteTarget(entry)}
                              aria-label="O'chirish"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <EntryDialog
        entry={editing}
        mode={dialogMode}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={load}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>O&apos;chirishni tasdiqlang</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteTarget?.nameUz}</strong> ({deleteTarget?.key}) ko&apos;rsatkichini
              o&apos;chirishga ishonchingiz komilmi? Bu amal qaytarib bo&apos;lmaydi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              <Trash2 className="size-4" />
              O&apos;chirish
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
