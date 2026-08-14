"use client";
// Consent gate — full-screen, shown when authenticated but no consent
import * as React from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { api } from "@/lib/api-client";
import type { SessionUser } from "@/lib/types";
import { CONSENT_TEXT_UZ, CONSENT_VERSION } from "@/lib/config";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  Loader2,
  Lock,
  FileText,
  AlertCircle,
} from "lucide-react";

interface ConsentResp {
  session: SessionUser;
}

export default function ConsentView() {
  const { setSession, goRoleHome, session } = useApp();
  const [accepted, setAccepted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  // If somehow no session — bounce to auth
  React.useEffect(() => {
    if (!session) {
      useApp.getState().setView("auth");
    }
  }, [session]);

  async function onAccept() {
    if (!accepted) {
      toast.error("Avval rozilik matnini o'qib, tasdiqlang");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<ConsentResp>("/api/consent", {
        accepted: true,
        version: CONSENT_VERSION,
      });
      setSession(res.session);
      toast.success("Rozilingiz qabul qilindi");
      goRoleHome(res.session.role);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Rozilik saqlanmadi"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/8 via-teal-50/40 to-emerald-50/30 dark:from-primary/15 dark:via-teal-950/30 dark:to-emerald-950/20" />
      <div className="absolute inset-0 -z-10 bg-grid-teal opacity-50" />

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-2xl flex-col justify-center px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="shadow-lg">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <ShieldCheck className="size-6" aria-hidden="true" />
                </div>
                <Badge variant="secondary" className="gap-1">
                  <FileText className="size-3" aria-hidden="true" />
                  Versiya: {CONSENT_VERSION}
                </Badge>
              </div>
              <CardTitle className="text-2xl">
                Sog&apos;liq ma&apos;lumotiga rozilik
              </CardTitle>
              <CardDescription>
                Davom etish uchun quyidagi rozilik matnini o&apos;qib,
                tasdiqlashingiz kerak.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div
                className="scroll-mg max-h-80 overflow-y-auto rounded-xl border bg-secondary/30 p-4 text-sm leading-relaxed text-foreground/90 whitespace-pre-line"
                aria-label="Rozilik matni"
                role="region"
              >
                {CONSENT_TEXT_UZ}
              </div>

              <label
                htmlFor="consent-accept"
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3 transition-colors hover:bg-primary/10"
              >
                <Checkbox
                  id="consent-accept"
                  checked={accepted}
                  onCheckedChange={(v) => setAccepted(v === true)}
                  className="mt-0.5"
                />
                <span className="text-sm font-medium text-foreground">
                  Men yuqoridagi rozilik matnini o&apos;qidim va roziman
                </span>
              </label>

              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p>
                    Roziligingizni istalgan vaqtda{" "}
                    <span className="font-medium">Sozlamalar</span> bo&apos;limida
                    bekor qila olasiz.
                  </p>
                  <p>
                    Bu rozilik O&apos;zbekiston Respublikasi qonunchiligiga
                    muvofiq (ZRU-547, VM-570).
                  </p>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-3">
              <Button
                onClick={onAccept}
                disabled={!accepted || submitting}
                className="w-full gap-2"
                size="lg"
              >
                {submitting ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <ShieldCheck className="size-4" aria-hidden="true" />
                )}
                {submitting ? "Saqlanmoqda..." : "Rozilik berish"}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <Lock className="size-3" aria-hidden="true" />
                Ma&apos;lumotlaringiz O&apos;zbekiston hududida saqlanadi
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
