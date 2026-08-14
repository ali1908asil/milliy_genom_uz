"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Users as UsersIcon,
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";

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
import { ROLE_LABEL, type Role, type Plan } from "@/lib/types";
import { formatDate } from "@/lib/config";
import { cn } from "@/lib/utils";

interface AdminUser {
  id: string;
  name: string;
  phone: string;
  role: Role;
  plan: Plan;
  createdAt: string;
  hasConsent: boolean;
}

interface UsersResponse {
  users: AdminUser[];
}

const PAGE_SIZE = 20;

const ROLE_BADGE: Record<Role, string> = {
  ADMIN: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  DOCTOR: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800",
  LAB: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800",
  CORP: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800",
  USER: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-300 dark:border-teal-800",
};

const PLAN_BADGE: Record<Plan, string> = {
  FREE: "bg-muted text-muted-foreground border-border",
  PREMIUM:
    "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
};

export default function AdminUsersView() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.get<UsersResponse>("/api/admin/users");
      setUsers(d.users ?? []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Foydalanuvchilar yuklanmadi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(0);
  }, [query]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.phone.toLowerCase().includes(q)
    );
  }, [users, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <UsersIcon className="size-6 text-primary" aria-hidden="true" />
            Foydalanuvchilar
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Jami: <strong>{users.length}</strong> foydalanuvchi. Telefon raqamlari maskalangan.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Ism yoki telefon bo'yicha..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
            aria-label="Foydalanuvchi qidirish"
          />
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
                    <TableHead className="min-w-40">Ism</TableHead>
                    <TableHead className="min-w-36">Telefon</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Reja</TableHead>
                    <TableHead className="text-center">Consent</TableHead>
                    <TableHead className="min-w-32">Ro'yxatdan o'tgan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        {query
                          ? "Qidiruv bo'yicha natija topilmadi."
                          : "Foydalanuvchilar yo'q."}
                      </TableCell>
                    </TableRow>
                  ) : (
                    pageItems.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {u.phone}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("font-medium", ROLE_BADGE[u.role])}>
                            {ROLE_LABEL[u.role]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("font-medium", PLAN_BADGE[u.plan])}>
                            {u.plan === "PREMIUM" ? "⭐ PREMIUM" : "FREE"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {u.hasConsent ? (
                            <ShieldCheck
                              className="size-4 mx-auto text-emerald-600"
                              aria-label="Consent berilgan"
                            />
                          ) : (
                            <ShieldOff
                              className="size-4 mx-auto text-muted-foreground"
                              aria-label="Consent yo'q"
                            />
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {formatDate(u.createdAt)}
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

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-muted-foreground">
            Sahifa {safePage + 1} / {totalPages} • {filtered.length} ta yozuv
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
            >
              <ChevronLeft className="size-4" />
              Oldingi
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
            >
              Keyingi
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
