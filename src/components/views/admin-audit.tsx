"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ScrollText,
  Download,
  Filter,
  FileText,
  MessageSquare,
} from "lucide-react";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/config";
import type { AuditVerdict } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AuditLog {
  id: string;
  interpretId?: string | null;
  aiMessageId?: string | null;
  verdict: AuditVerdict;
  note?: string | null;
  createdAt: string;
  doctorId?: string | null;
  doctorName?: string | null;
  summaryUz?: string | null;
  nextStepUz?: string | null;
  resultId?: string | null;
  userName?: string;
}

interface AuditResponse {
  logs: AuditLog[];
}

const VERDICT_BADGE: Record<AuditVerdict, { label: string; className: string }> = {
  PENDING: {
    label: "Kutilmoqda",
    className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800",
  },
  OK: {
    label: "Tasdiqlangan",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800",
  },
  NEEDS_FIX: {
    label: "Tuzatish kerak",
    className: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800",
  },
};

export default function AdminAuditView() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verdictFilter, setVerdictFilter] = useState<"ALL" | AuditVerdict>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "interpret" | "aiMessage">("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.get<AuditResponse>("/api/admin/audit");
      setLogs(d.logs ?? []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Audit loglar yuklanmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (verdictFilter !== "ALL" && l.verdict !== verdictFilter) return false;
      if (typeFilter === "interpret" && !l.interpretId) return false;
      if (typeFilter === "aiMessage" && !l.aiMessageId) return false;
      return true;
    });
  }, [logs, verdictFilter, typeFilter]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ScrollText className="size-6 text-primary" aria-hidden="true" />
            Audit loglar (huquqiy)
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Har AI so&apos;rov va sharh yozilgan. ZRU-547 talabi.
          </p>
        </div>
        <Button variant="outline" disabled>
          <Download className="size-4" />
          CSV yuklab olish (tez orada)
        </Button>
      </header>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="size-4 text-muted-foreground" aria-hidden="true" />
              <span className="text-sm font-medium">Filtrlar:</span>
            </div>
            <Select
              value={verdictFilter}
              onValueChange={(v) => setVerdictFilter(v as typeof verdictFilter)}
            >
              <SelectTrigger className="w-40 h-8 text-xs">
                <SelectValue placeholder="Verdict" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Barchasi (verdict)</SelectItem>
                <SelectItem value="PENDING">Kutilmoqda</SelectItem>
                <SelectItem value="OK">Tasdiqlangan</SelectItem>
                <SelectItem value="NEEDS_FIX">Tuzatish kerak</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={typeFilter}
              onValueChange={(v) => setTypeFilter(v as typeof typeFilter)}
            >
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue placeholder="Tur" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Barchasi (tur)</SelectItem>
                <SelectItem value="interpret">Natija sharhi</SelectItem>
                <SelectItem value="aiMessage">AI javob</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground ml-auto">
              {filtered.length} / {logs.length} yozuv
            </span>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <Skeleton className="h-96 w-full" />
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
                    <TableHead className="min-w-40">Sana</TableHead>
                    <TableHead className="min-w-32">Tur</TableHead>
                    <TableHead className="min-w-32">Verdict</TableHead>
                    <TableHead className="min-w-32">Shifokor</TableHead>
                    <TableHead>Izoh</TableHead>
                    <TableHead className="min-w-40">Bemor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        Audit loglar topilmadi.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((log) => {
                      const isInterpret = Boolean(log.interpretId);
                      const verdictInfo = VERDICT_BADGE[log.verdict];
                      return (
                        <TableRow key={log.id}>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatDateTime(log.createdAt)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={cn(
                                "font-medium",
                                isInterpret
                                  ? "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-300 dark:border-teal-800"
                                  : "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700"
                              )}
                            >
                              {isInterpret ? (
                                <>
                                  <FileText className="size-3" /> Natija sharhi
                                </>
                              ) : (
                                <>
                                  <MessageSquare className="size-3" /> AI javob
                                </>
                              )}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={cn("font-medium", verdictInfo.className)}>
                              {verdictInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {log.doctorName ?? <span className="text-muted-foreground">—</span>}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-xs">
                            {log.note ?? <span className="text-muted-foreground">—</span>}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {log.userName ?? "—"}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
