"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CreditCard, Wallet, CheckCircle2, Clock3, XCircle } from "lucide-react";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatUzs } from "@/lib/config";
import type { PayProvider, PayStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Payment {
  id: string;
  provider: PayProvider;
  amountUzs: number;
  purpose: string;
  status: PayStatus;
  createdAt: string;
  paidAt?: string | null;
  userName?: string;
  userId?: string | null;
}

interface PaymentsResponse {
  payments: Payment[];
}

const PROVIDER_BADGE: Record<PayProvider, string> = {
  PAYME: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-300 dark:border-teal-800",
  CLICK: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800",
  UZUM: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800",
  INVOICE: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
};

const STATUS_BADGE: Record<PayStatus, { label: string; className: string }> = {
  PENDING: {
    label: "Kutilmoqda",
    className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800",
  },
  PAID: {
    label: "To'langan",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800",
  },
  FAILED: {
    label: "Xato",
    className: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800",
  },
  REFUNDED: {
    label: "Qaytarilgan",
    className: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  },
};

const PURPOSE_LABELS: Record<string, string> = {
  premium_sub: "Premium obuna",
  lab_billing: "Laboratoriya to'lovi",
  corp: "Korxona to'lovi",
};

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
  tone: "default" | "emerald" | "amber" | "rose";
}) {
  const toneClass =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
      : tone === "amber"
        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
        : tone === "rose"
          ? "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
          : "bg-primary/10 text-primary";
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold mt-1">{value}</p>
        </div>
        <div className={cn("rounded-lg p-2", toneClass)}>
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </div>
    </Card>
  );
}

export default function AdminPaymentsView() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.get<PaymentsResponse>("/api/admin/payments");
      setPayments(d.payments ?? []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "To'lovlar yuklanmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const paid = payments.filter((p) => p.status === "PAID");
    const pending = payments.filter((p) => p.status === "PENDING");
    const failed = payments.filter((p) => p.status === "FAILED");
    const totalRevenue = paid.reduce((s, p) => s + p.amountUzs, 0);
    return {
      totalRevenue,
      paidCount: paid.length,
      pendingCount: pending.length,
      failedCount: failed.length,
    };
  }, [payments]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <CreditCard className="size-6 text-primary" aria-hidden="true" />
          To&apos;lovlar
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Payme, Click, Uzum va invoitsalar. Barcha summalar so&apos;mda.
        </p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Jami daromad"
          value={formatUzs(stats.totalRevenue)}
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          label="To'langan"
          value={stats.paidCount.toString()}
          icon={CheckCircle2}
          tone="default"
        />
        <StatCard
          label="Kutilmoqda"
          value={stats.pendingCount.toString()}
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          label="Xato"
          value={stats.failedCount.toString()}
          icon={XCircle}
          tone="rose"
        />
      </div>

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
                    <TableHead className="min-w-36">Sana</TableHead>
                    <TableHead className="min-w-40">Foydalanuvchi</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead className="min-w-32">Summa</TableHead>
                    <TableHead>Maqsad</TableHead>
                    <TableHead>Holat</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        To&apos;lovlar yo&apos;q.
                      </TableCell>
                    </TableRow>
                  ) : (
                    payments.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDateTime(p.createdAt)}
                        </TableCell>
                        <TableCell>
                          {p.userName && p.userName !== "—" ? (
                            <div>
                              <div className="font-medium text-sm">{p.userName}</div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn("font-medium", PROVIDER_BADGE[p.provider])}
                          >
                            {p.provider}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold">{formatUzs(p.amountUzs)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {PURPOSE_LABELS[p.purpose] ?? p.purpose}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn("font-medium", STATUS_BADGE[p.status].className)}
                          >
                            {STATUS_BADGE[p.status].label}
                          </Badge>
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
    </div>
  );
}
