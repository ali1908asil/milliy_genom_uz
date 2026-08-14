"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Inbox, Phone, FlaskConical, Building2, User, MessageSquare, Clock } from "lucide-react";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/config";
import { cn } from "@/lib/utils";

interface Lead {
  id: string;
  name: string;
  phone: string;
  type: "lab" | "corp" | "user";
  message?: string | null;
  createdAt: string;
}

interface LeadsResponse {
  leads: Lead[];
}

const TYPE_META: Record<
  Lead["type"],
  { label: string; icon: typeof FlaskConical; className: string }
> = {
  lab: {
    label: "Laboratoriya",
    icon: FlaskConical,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800",
  },
  corp: {
    label: "Korxona",
    icon: Building2,
    className: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800",
  },
  user: {
    label: "Foydalanuvchi",
    icon: User,
    className: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-300 dark:border-teal-800",
  },
};

export default function AdminLeadsView() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.get<LeadsResponse>("/api/admin/leads");
      setLeads(d.leads ?? []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Leadlar yuklanmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    return {
      total: leads.length,
      lab: leads.filter((l) => l.type === "lab").length,
      corp: leads.filter((l) => l.type === "corp").length,
      user: leads.filter((l) => l.type === "user").length,
    };
  }, [leads]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Inbox className="size-6 text-primary" aria-hidden="true" />
          Leadlar (demo so&apos;rovlar)
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Jami: <strong>{counts.total}</strong> lead. Bog&apos;lanish kerak bo&apos;lganlar ustuvor.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Laboratoriya</p>
          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
            {counts.lab}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Korxona</p>
          <p className="text-2xl font-bold text-rose-700 dark:text-rose-300 mt-1">
            {counts.corp}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Foydalanuvchi</p>
          <p className="text-2xl font-bold text-teal-700 dark:text-teal-300 mt-1">
            {counts.user}
          </p>
        </Card>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : error ? (
        <Card className="p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={load}>
            Qayta urinish
          </Button>
        </Card>
      ) : leads.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-lg">📭 Hozircha leadlar yo&apos;q.</p>
          <p className="text-sm text-muted-foreground mt-1">
            B2B sahifalardagi &quot;Demo so&apos;rash&quot; formalari orqali keladi.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto scroll-mg pr-1">
          {leads.map((lead, i) => {
            const meta = TYPE_META[lead.type];
            const Icon = meta.icon;
            return (
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15, delay: Math.min(i * 0.02, 0.2) }}
              >
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                          <Icon className="size-4" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{lead.name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 font-mono">
                            <Phone className="size-3" aria-hidden="true" />
                            {lead.phone}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className={cn("font-medium", meta.className)}>
                        {meta.label}
                      </Badge>
                    </div>

                    {lead.message && (
                      <div className="rounded-md bg-muted/50 p-2 text-xs text-muted-foreground flex gap-2">
                        <MessageSquare className="size-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <p className="whitespace-pre-wrap">{lead.message}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t pt-2">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="size-3" aria-hidden="true" />
                        {formatDateTime(lead.createdAt)}
                      </span>
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800"
                      >
                        Bog&apos;lanish kerak
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
