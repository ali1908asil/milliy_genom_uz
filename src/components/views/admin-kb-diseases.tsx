"use client";

// Admin — Kasalliklar bilim bazasi (Disease Knowledge Base) CRUD paneli
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Activity, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";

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
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

type Severity = "LOW" | "MEDIUM" | "HIGH";

interface DiseaseEntryView {
  key: string;
  nameUz: string;
  nameRu: string;
  category: Category;
  severity: Severity;
  relatedMarkers: string[];
  symptomsUz: string;
  riskFactorsUz: string;
  nextStepUz: string;
  localContextUz: string;
  preventionUz: string;
  explainUz: string;
  explainRu: string;
  isActive: boolean;
}

interface DiseasesResponse {
  entries: DiseaseEntryView[];
}

const SEVERITY_BADGE: Record<Severity, string> = {
  LOW: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800",
  MEDIUM:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800",
  HIGH: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800",
};

const SEVERITY_LABEL: Record<Severity, string> = {
  LOW: "Past",
  MEDIUM: "O'rta",
  HIGH: "Yuqori",
};

function emptyForm(): DiseaseEntryView {
  return {
    key: "",
    nameUz: "",
    nameRu: "",
    category: "B",
    severity: "MEDIUM",
    relatedMarkers: [],
    symptomsUz: "",
    riskFactorsUz: "",
    nextStepUz: "",
    localContextUz: "",
    preventionUz: "",
    explainUz: "",
    explainRu: "",
    isActive: true,
  };
}

export default function AdminKbDiseasesView() {
  const [entries, setEntries] = useState<DiseaseEntryView[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [form, setForm] = useState<DiseaseEntryView>(emptyForm());
  const [markersText, setMarkersText] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteKey, setDeleteKey] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<DiseasesResponse>("/api/kb/diseases");
      setEntries(res.entries);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Yuklashda xato");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? entries.filter(
        (e) =>
          e.key.toLowerCase().includes(q) ||
          e.nameUz.toLowerCase().includes(q) ||
          e.nameRu.toLowerCase().includes(q) ||
          e.relatedMarkers.some((m) => m.toLowerCase().includes(q))
      )
    : entries;

  function openCreate() {
    setEditingKey(null);
    setForm(emptyForm());
    setMarkersText("");
    setDialogOpen(true);
  }

  function openEdit(entry: DiseaseEntryView) {
    setEditingKey(entry.key);
    setForm({ ...entry });
    setMarkersText(entry.relatedMarkers.join(", "));
    setDialogOpen(true);
  }

  function set<K extends keyof DiseaseEntryView>(
    field: K,
    value: DiseaseEntryView[K]
  ) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function save() {
    const relatedMarkers = markersText
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    if (relatedMarkers.length === 0) {
      toast.error("Kamida bitta bog'liq marker kaliti kiriting (masalan: HGB, FERR)");
      return;
    }
    const payload = {
      key: form.key.trim().toUpperCase(),
      nameUz: form.nameUz.trim(),
      nameRu: form.nameRu.trim(),
      category: form.category,
      severity: form.severity,
      relatedMarkers,
      symptomsUz: form.symptomsUz.trim(),
      riskFactorsUz: form.riskFactorsUz.trim(),
      nextStepUz: form.nextStepUz.trim(),
      localContextUz: form.localContextUz.trim(),
      preventionUz: form.preventionUz.trim(),
      explainUz: form.explainUz.trim(),
      explainRu: form.explainRu.trim(),
    };
    setSaving(true);
    try {
      if (editingKey) {
        await api.put(`/api/kb/diseases/${editingKey}`, payload);
        toast.success("Yozuv yangilandi");
      } else {
        await api.post("/api/kb/diseases", payload);
        toast.success("Yangi yozuv qo'shildi");
      }
      setDialogOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Saqlashda xato");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!deleteKey) return;
    setDeleting(true);
    try {
      await api.del(`/api/kb/diseases/${deleteKey}`);
      toast.success("Yozuv o'chirildi (arxivlandi)");
      setDeleteKey(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "O'chirishda xato");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Activity className="h-6 w-6 text-primary" />
            Kasalliklar bilim bazasi
          </h1>
          <p className="text-sm text-muted-foreground">
            Navigatsion signal yozuvlari — tashxis emas. Markerlar bilan
            bog'lanadi va AI maslahatchida ishlatiladi.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Yangi yozuv
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Qidirish: nom, kalit yoki marker..."
          className="pl-9"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-2/3" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kalit</TableHead>
                  <TableHead>Nomi (UZ)</TableHead>
                  <TableHead>Kategoriya</TableHead>
                  <TableHead>Xavf darajasi</TableHead>
                  <TableHead>Bog'liq markerlar</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-10 text-center text-muted-foreground"
                    >
                      Yozuv topilmadi
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((entry) => (
                    <TableRow key={entry.key}>
                      <TableCell className="font-mono text-xs">
                        {entry.key}
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <div className="truncate font-medium">{entry.nameUz}</div>
                        <div className="truncate text-xs text-muted-foreground">
                          {entry.nameRu}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{entry.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn("text-xs", SEVERITY_BADGE[entry.severity])}
                        >
                          {SEVERITY_LABEL[entry.severity]}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <div className="flex flex-wrap gap-1">
                          {entry.relatedMarkers.map((m) => (
                            <Badge
                              key={m}
                              variant="secondary"
                              className="font-mono text-[10px]"
                            >
                              {m}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(entry)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => setDeleteKey(entry.key)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingKey ? `Tahrirlash: ${editingKey}` : "Yangi kasallik yozuvi"}
            </DialogTitle>
            <DialogDescription>
              Bu yozuvlar foydalanuvchiga tashxis sifatida emas, faqat
              &quot;shifokor bilan muhokama qiling&quot; signali sifatida ko'rsatiladi.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="d-key">Kalit (KEY)</Label>
              <Input
                id="d-key"
                value={form.key}
                disabled={!!editingKey}
                onChange={(e) => set("key", e.target.value)}
                placeholder="IRON_DEF_ANEMIA"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="d-markers">Bog'liq markerlar (vergul bilan)</Label>
              <Input
                id="d-markers"
                value={markersText}
                onChange={(e) => setMarkersText(e.target.value)}
                placeholder="HGB, FERR, FE"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="d-nameUz">Nomi (UZ)</Label>
              <Input
                id="d-nameUz"
                value={form.nameUz}
                onChange={(e) => set("nameUz", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="d-nameRu">Nomi (RU)</Label>
              <Input
                id="d-nameRu"
                value={form.nameRu}
                onChange={(e) => set("nameRu", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Kategoriya</Label>
              <Select
                value={form.category}
                onValueChange={(v) => set("category", v as Category)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A — umumiy</SelectItem>
                  <SelectItem value="B">B — shifokor nazorati</SelectItem>
                  <SelectItem value="C">C — turmush tarzi</SelectItem>
                  <SelectItem value="D">D — qo'shimcha</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Xavf darajasi</Label>
              <Select
                value={form.severity}
                onValueChange={(v) => set("severity", v as Severity)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Past</SelectItem>
                  <SelectItem value="MEDIUM">O'rta</SelectItem>
                  <SelectItem value="HIGH">Yuqori</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="d-symptoms">Alomatlar (UZ)</Label>
              <Textarea
                id="d-symptoms"
                rows={2}
                value={form.symptomsUz}
                onChange={(e) => set("symptomsUz", e.target.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="d-risk">Xavf omillari (UZ)</Label>
              <Textarea
                id="d-risk"
                rows={2}
                value={form.riskFactorsUz}
                onChange={(e) => set("riskFactorsUz", e.target.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="d-next">Keyingi qadam (UZ)</Label>
              <Textarea
                id="d-next"
                rows={2}
                value={form.nextStepUz}
                onChange={(e) => set("nextStepUz", e.target.value)}
                placeholder="Qaysi shifokorga murojaat qilish kerak"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="d-local">Mahalliy kontekst (UZ)</Label>
              <Textarea
                id="d-local"
                rows={2}
                value={form.localContextUz}
                onChange={(e) => set("localContextUz", e.target.value)}
                placeholder="O'zbekiston uchun xos holatlar"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="d-prev">Oldini olish (UZ)</Label>
              <Textarea
                id="d-prev"
                rows={2}
                value={form.preventionUz}
                onChange={(e) => set("preventionUz", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="d-explainUz">Izoh (UZ)</Label>
              <Textarea
                id="d-explainUz"
                rows={2}
                value={form.explainUz}
                onChange={(e) => set("explainUz", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="d-explainRu">Izoh (RU)</Label>
              <Textarea
                id="d-explainRu"
                rows={2}
                value={form.explainRu}
                onChange={(e) => set("explainRu", e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Bekor qilish
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Saqlash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog
        open={!!deleteKey}
        onOpenChange={(open) => !open && setDeleteKey(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Yozuvni o'chirish</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteKey} yozuvi arxivlanadi (isActive=false). Uni keyinroq
              qayta faollashtirish mumkin.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
            <AlertDialogAction onClick={remove} disabled={deleting}>
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              O'chirish
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
