"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { FlaskConical, Search, Phone, Info } from "lucide-react";

import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/config";
import { cn } from "@/lib/utils";

interface AdminUser {
  id: string;
  name: string;
  phone: string;
  role: string;
  plan: string;
  createdAt: string;
  hasConsent: boolean;
  labId?: string | null;
  corpId?: string | null;
}

interface UsersResponse {
  users: AdminUser[];
}

const PLAN_BADGE: Record<string, string> = {
  FREE: "bg-muted text-muted-foreground border-border",
  PREMIUM: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
};

export default function AdminLabsView() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.get<UsersResponse>("/api/admin/users");
      setUsers(d.users ?? []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Laboratoriyalar yuklanmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const labs = useMemo(() => {
    const filtered = users.filter((u) => u.role === "LAB");
    const q = query.toLowerCase().trim();
    if (!q) return filtered;
    return filtered.filter(
      (u) => u.name.toLowerCase().includes(q) || u.phone.toLowerCase().includes(q)
    );
  }, [users, query]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FlaskConical className="size-6 text-primary" aria-hidden="true" />
            Laboratoriyalar
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Laboratoriya hamkorlari ro&apos;yxati. Batafsil boshqaruv tez orada.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Qidirish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
            aria-label="Laboratoriya qidirish"
          />
        </div>
      </header>

      <div className="flex items-start gap-2 text-xs text-muted-foreground bg-primary/5 border border-primary/20 rounded-lg p-3">
        <Info className="size-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
        <p>
          Laboratoriyalar white-label rejimda ishlaydi — bemorlar o&apos;z brendingida natija ko&apos;radi.
          Har bir natija avtomatik AI tomonidan sharhlanadi.
        </p>
      </div>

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
                    <TableHead className="min-w-40">Nomi</TableHead>
                    <TableHead className="min-w-36">Telefon</TableHead>
                    <TableHead>Laboratoriya</TableHead>
                    <TableHead>Reja</TableHead>
                    <TableHead className="min-w-32">Yaratilgan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {labs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        Laboratoriyalar topilmadi.
                      </TableCell>
                    </TableRow>
                  ) : (
                    labs.map((lab) => (
                      <TableRow key={lab.id}>
                        <TableCell className="font-medium">{lab.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground flex items-center gap-1">
                          <Phone className="size-3" aria-hidden="true" />
                          {lab.phone}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800"
                          >
                            <FlaskConical className="size-3" />
                            {lab.labId ? "Faol hamkor" : "—"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("font-medium", PLAN_BADGE[lab.plan] ?? PLAN_BADGE.FREE)}>
                            {lab.plan}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(lab.createdAt)}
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
