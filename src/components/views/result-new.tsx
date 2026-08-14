"use client";
// New result wizard — 3 steps: source → markers → processing
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  PencilLineIcon,
  UploadIcon,
  XIcon,
  SearchIcon,
  PlusIcon,
  ShieldCheckIcon,
  Loader2Icon,
  FileTextIcon,
} from "lucide-react";
import { format } from "date-fns";

import { useApp } from "@/lib/store";
import { api } from "@/lib/api-client";
import type { Category, HealthResultView } from "@/lib/types";
import { CATEGORY_INFO } from "@/lib/types";
import { DISCLAIMER_UZ } from "@/lib/guardrail";
import { CONSENT_VERSION } from "@/lib/config";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

// KB entry shape from /api/kb
interface KbEntryView {
  key: string;
  nameUz: string;
  nameRu: string;
  category: Category;
  refLow: number | null;
  refHigh: number | null;
  unit: string;
}

interface MarkerRow {
  uid: string; // local-only id
  code: string;
  nameUz: string;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  category: Category;
  value: string; // controlled input
}

let uidCounter = 0;
function nextUid() {
  uidCounter += 1;
  return `row-${uidCounter}`;
}

export default function ResultNewView() {
  const { setView, setSelectedResultId, setSession } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // KB
  const [kb, setKb] = useState<KbEntryView[] | null>(null);
  const [kbError, setKbError] = useState<string | null>(null);
  const [comboOpen, setComboOpen] = useState(false);

  // Markers
  const [rows, setRows] = useState<MarkerRow[]>([]);
  const [takenAt, setTakenAt] = useState<Date | undefined>(new Date());

  // Submit
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await api.get<{ entries: KbEntryView[] }>("/api/kb");
        if (alive) setKb(r.entries);
      } catch (e) {
        if (alive) {
          setKbError(e instanceof Error ? e.message : "Bilim bazasini yuklab bo'lmadi");
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const selectedCodes = useMemo(() => new Set(rows.map((r) => r.code)), [rows]);

  function addMarker(kb: KbEntryView) {
    if (selectedCodes.has(kb.key)) {
      toast.warning("Bu ko'rsatkich allaqachon qo'shilgan");
      return;
    }
    setRows((prev) => [
      ...prev,
      {
        uid: nextUid(),
        code: kb.key,
        nameUz: kb.nameUz,
        unit: kb.unit,
        refLow: kb.refLow,
        refHigh: kb.refHigh,
        category: kb.category,
        value: "",
      },
    ]);
    setComboOpen(false);
  }

  function removeRow(uid: string) {
    setRows((prev) => prev.filter((r) => r.uid !== uid));
  }

  function updateRow(uid: string, patch: Partial<MarkerRow>) {
    setRows((prev) => prev.map((r) => (r.uid === uid ? { ...r, ...patch } : r)));
  }

  const canSubmit = rows.length >= 1 && rows.every((r) => r.value !== "" && !isNaN(Number(r.value)));

  async function handleSubmit() {
    if (!canSubmit) {
      toast.error("Iltimos, barcha qiymatlarni to'g'ri kiriting");
      return;
    }
    setStep(3);
    setSubmitting(true);
    // Brief loading UX (the API runs synchronously but show progress)
    await new Promise((r) => setTimeout(r, 900));
    try {
      const body = {
        takenAt: takenAt ? takenAt.toISOString() : "",
        markers: rows.map((r) => ({
          code: r.code,
          nameUz: r.nameUz,
          value: Number(r.value),
          unit: r.unit,
          refLow: r.refLow,
          refHigh: r.refHigh,
        })),
      };
      const resp = await api.post<{ result: HealthResultView; session?: import("@/lib/types").SessionUser }>(
        "/api/results",
        body
      );
      if (resp.session) setSession(resp.session);
      setSelectedResultId(resp.result.id);
      toast.success("AI tahlil tayyor!");
      setView("result-detail");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Tahlil yaratilmadi";
      // FREE_LIMIT style error → subscription
      if (/bepul|cheklov|limit|free/i.test(msg)) {
        toast.error("Bepul cheklovga yetdingiz. Premiumga o'ting.");
        setView("subscription");
      } else {
        toast.error(msg);
        setStep(2);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-6 md:py-10">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => (step === 1 ? setView("cabinet") : setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s)))}
        className="mb-4"
      >
        <ArrowLeftIcon className="size-4" />
        {step === 1 ? "Kabinet" : "Orqaga"}
      </Button>

      {/* Progress indicator */}
      <div className="mb-6 flex items-center gap-2">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex flex-1 items-center gap-2">
            <div
              className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium transition-colors ${
                step >= n
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground"
              }`}
            >
              {step > n ? <CheckIcon className="size-4" /> : n}
            </div>
            <div className="hidden text-sm sm:block">
              {n === 1 && "Manba"}
              {n === 2 && "Ko'rsatkichlar"}
              {n === 3 && "Tahlil"}
            </div>
            {n < 3 && <div className={`h-0.5 flex-1 ${step > n ? "bg-primary" : "bg-border"}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>1. Natija manbasini tanlang</CardTitle>
                    <CardDescription>
                      Tahlilingizni qanday kiritmoqchisiz?
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2">
                    {/* Manual */}
                    <button
                      onClick={() => setStep(2)}
                      className="group flex flex-col items-start gap-3 rounded-xl border-2 border-border p-5 text-left transition-all hover:border-primary hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="rounded-lg bg-primary/10 p-3 text-primary">
                        <PencilLineIcon className="size-6" />
                      </div>
                      <div className="text-base font-semibold">Qo'lda kiritish</div>
                      <p className="text-sm text-muted-foreground">
                        Ko'rsatkichlarni bilim bazasidan tanlab, qiymatlarini kiriting.
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">
                        Boshlash <ArrowRightIcon className="size-4" />
                      </span>
                    </button>

                    {/* Upload (MOCK) */}
                    <div className="flex flex-col items-start gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-5 opacity-70">
                      <div className="rounded-lg bg-muted p-3 text-muted-foreground">
                        <UploadIcon className="size-6" />
                      </div>
                      <div className="text-base font-semibold text-muted-foreground">
                        Fayl yuklash (PDF / rasm)
                      </div>
                      <p className="text-sm text-muted-foreground">
                        OCR avtomatik o'qish tez orada. Hozir qo'lda kiriting.
                      </p>
                      <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                        Tez orada
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>2. Ko'rsatkichlarni kiriting</CardTitle>
                    <CardDescription>
                      Bilim bazasidan ko'rsatkich tanlang va qiymatini kiriting.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Date */}
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="taken-at">Tahlil sanasi (ixtiyoriy)</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            id="taken-at"
                            variant="outline"
                            className="w-full justify-start text-left font-normal sm:w-56"
                          >
                            {takenAt ? format(takenAt, "dd.MM.yyyy") : "Sanani tanlang"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={takenAt}
                            onSelect={setTakenAt}
                            initialFocus
                            disabled={(d) => d > new Date()}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* KB selector */}
                    <div className="flex flex-col gap-1.5">
                      <Label>Ko'rsatkich qo'shish</Label>
                      <Popover open={comboOpen} onOpenChange={setComboOpen}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-muted-foreground">
                            <SearchIcon className="size-4" />
                            Qidirish (masalan: gemoglobin, TSH, glyukoza)...
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-72 p-0" align="start">
                          <Command>
                            <CommandInput placeholder="Qidirish..." />
                            <CommandList>
                              <CommandEmpty>Hech narsa topilmadi.</CommandEmpty>
                              <CommandGroup heading="Bilim bazasi">
                                {kb === null && (
                                  <div className="space-y-2 p-2">
                                    <Skeleton className="h-8 w-full" />
                                    <Skeleton className="h-8 w-full" />
                                  </div>
                                )}
                                {kb?.map((entry) => (
                                  <CommandItem
                                    key={entry.key}
                                    value={`${entry.key} ${entry.nameUz} ${entry.nameRu}`}
                                    onSelect={() => addMarker(entry)}
                                    disabled={selectedCodes.has(entry.key)}
                                  >
                                    <div className="flex w-full items-center justify-between gap-2">
                                      <div className="flex flex-col">
                                        <span className="font-medium">{entry.nameUz}</span>
                                        <span className="text-xs text-muted-foreground">
                                          {entry.key} • {CATEGORY_INFO[entry.category].label}
                                        </span>
                                      </div>
                                      {selectedCodes.has(entry.key) && (
                                        <CheckIcon className="size-4 text-emerald-600" />
                                      )}
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      {kbError && (
                        <p className="text-xs text-rose-600">{kbError}</p>
                      )}
                    </div>

                    {/* Added rows */}
                    {rows.length === 0 ? (
                      <div className="rounded-lg border border-dashed bg-muted/30 p-6 text-center">
                        <PlusIcon className="mx-auto size-6 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">
                          Kamida bitta ko'rsatkich qo'shing
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {rows.map((row) => (
                          <div
                            key={row.uid}
                            className="rounded-lg border bg-card p-3 shadow-sm"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-col">
                                <span className="font-medium">{row.nameUz}</span>
                                <span className="text-xs text-muted-foreground">
                                  {row.code} • {CATEGORY_INFO[row.category].label}
                                </span>
                              </div>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="size-7 text-muted-foreground hover:text-rose-600"
                                onClick={() => removeRow(row.uid)}
                                aria-label="O'chirish"
                              >
                                <XIcon className="size-4" />
                              </Button>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                              <div className="col-span-2 sm:col-span-1">
                                <Label className="text-xs">Qiymat</Label>
                                <Input
                                  type="number"
                                  inputMode="decimal"
                                  step="any"
                                  value={row.value}
                                  onChange={(e) => updateRow(row.uid, { value: e.target.value })}
                                  placeholder="0.00"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Birlik</Label>
                                <Input value={row.unit} readOnly className="bg-muted/40" />
                              </div>
                              <div>
                                <Label className="text-xs">Norma</Label>
                                <Input
                                  value={
                                    row.refLow != null && row.refHigh != null
                                      ? `${row.refLow} – ${row.refHigh}`
                                      : row.refLow != null
                                      ? `≥ ${row.refLow}`
                                      : row.refHigh != null
                                      ? `≤ ${row.refHigh}`
                                      : "—"
                                  }
                                  readOnly
                                  className="bg-muted/40"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-2">
                      <Button variant="ghost" onClick={() => setStep(1)}>
                        <ArrowLeftIcon className="size-4" />
                        Manba
                      </Button>
                      <Button onClick={handleSubmit} disabled={!canSubmit || submitting}>
                        Tahlil qilish
                        <ArrowRightIcon className="size-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
              >
                <Card>
                  <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                    <div className="rounded-full bg-primary/10 p-5 text-primary">
                      <Loader2Icon className="size-8 animate-spin" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold">AI tahlil qilmoqda...</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Bilim bazasidan ma'lumot olinmoqda va guardrail filtri qo'llanmoqda.
                      </p>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <ShieldCheckIcon className="size-4 text-primary" />
                      Bu tashxis emas — profilaktika vositasi
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20">
            <CardContent className="space-y-3 p-4 md:p-6">
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-800 dark:text-emerald-300">
                <ShieldCheckIcon className="size-4" />
                Rozilik berilgan ({CONSENT_VERSION})
              </div>
              <p className="text-xs text-muted-foreground">
                Ma'lumotlaringiz O'zbekiston hududida saqlanadi. Hech kimga oshkor qilinmaydi.
              </p>
            </CardContent>
          </Card>

          <Alert className="mt-4 border-amber-200 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/20">
            <FileTextIcon className="size-4 text-amber-700" />
            <AlertTitle className="text-amber-900 dark:text-amber-200">Diqqat</AlertTitle>
            <AlertDescription className="text-xs text-amber-900 dark:text-amber-200">
              {DISCLAIMER_UZ}
            </AlertDescription>
          </Alert>

          {rows.length > 0 && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-sm">Tahlil ochilganda</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                <ul className="space-y-1.5">
                  <li>• Har bir ko'rsatkich rangli sharh oladi (🟢🟡🔴⚪)</li>
                  <li>• AI yordamchi savol berishingiz mumkin</li>
                  <li>• Shifokorga yo'naltirish tavsiyasi beriladi</li>
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
