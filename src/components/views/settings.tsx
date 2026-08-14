"use client";
// User settings — profile, locale, consent, plan, security
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeftIcon,
  UserIcon,
  GlobeIcon,
  ShieldCheckIcon,
  ShieldAlertIcon,
  CrownIcon,
  LogOutIcon,
  DatabaseIcon,
  FileTextIcon,
  Loader2Icon,
  CheckIcon,
} from "lucide-react";

import { useApp } from "@/lib/store";
import { api } from "@/lib/api-client";
import type { Locale, SessionUser } from "@/lib/types";
import { CONSENT_VERSION, formatDate } from "@/lib/config";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SettingsView() {
  const { session, setSession, setView, setLocale, locale } = useApp();
  const [revoking, setRevoking] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleRevokeConsent() {
    setRevoking(true);
    try {
      const resp = await api.del<{ session: SessionUser }>("/api/consent");
      setSession(resp.session);
      toast.success("Rozilik bekor qilindi. Sog'liq ma'lumotiga kirish cheklandi.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Rozilikni bekor qilib bo'lmadi";
      toast.error(msg);
    } finally {
      setRevoking(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await api.post("/api/auth/logout");
      setSession(null);
      setView("landing");
      toast.success("Tizimdan chiqdingiz");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Chiqish xatosi";
      toast.error(msg);
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-6 md:py-10">
      <Button variant="ghost" size="sm" onClick={() => setView("cabinet")} className="mb-4">
        <ArrowLeftIcon className="size-4" />
        Kabinet
      </Button>

      <h1 className="text-2xl font-bold tracking-tight">Sozlamalar</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Profil, til, rozilik va xavfsizlikni boshqaring.
      </p>

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-6 space-y-4"
      >
        {/* Profil */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserIcon className="size-4 text-primary" />
              Profil
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs text-muted-foreground">Ism</Label>
                <Input value={session?.name || ""} readOnly className="mt-1 bg-muted/40" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Telefon</Label>
                <Input value={session?.phone || ""} readOnly className="mt-1 bg-muted/40" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Profilni tahrirlash tez orada. Hozir faqat ko'rish mumkin.
            </p>
          </CardContent>
        </Card>

        {/* Til */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <GlobeIcon className="size-4 text-primary" />
              Til
            </CardTitle>
            <CardDescription>Interfeys tilini tanlang.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {(["uz", "ru"] as Locale[]).map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setLocale(l);
                    toast.success(l === "uz" ? "Til: O'zbekcha" : "Til: Русский");
                  }}
                  className={`flex items-center gap-2 rounded-lg border-2 px-4 py-2 text-sm transition-all ${
                    locale === l
                      ? "border-primary bg-primary/5 font-medium"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  {locale === l && <CheckIcon className="size-4 text-primary" />}
                  {l === "uz" ? "O'zbekcha" : "Русский"}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Hozircha faqat o'zbek tili to'liq qo'llab-quvvatlanadi.
            </p>
          </CardContent>
        </Card>

        {/* Rozilik (Consent) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheckIcon className="size-4 text-primary" />
              Rozilik (Consent) boshqaruvi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/20 p-3">
              <div className="flex items-center gap-2">
                {session?.hasConsent ? (
                  <>
                    <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <ShieldCheckIcon className="size-4" />
                    </span>
                    <div>
                      <div className="text-sm font-medium">Rozilik faol</div>
                      <div className="text-xs text-muted-foreground">Versiya: {CONSENT_VERSION}</div>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="flex size-7 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                      <ShieldAlertIcon className="size-4" />
                    </span>
                    <div>
                      <div className="text-sm font-medium">Rozilik berilmagan</div>
                      <div className="text-xs text-muted-foreground">Sog'liq ma'lumotiga kirish cheklangan</div>
                    </div>
                  </>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setView("legal-consent")}
              >
                <FileTextIcon className="size-4" />
                Rozilik matni
              </Button>
            </div>

            {session?.hasConsent && (
              <>
                <p className="text-xs text-muted-foreground">
                  Bekor qilsangiz, natijalaringizni ko'ra olmaysiz. Qayta rozilik berishingiz mumkin.
                </p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={revoking}>
                      {revoking ? (
                        <>
                          <Loader2Icon className="size-4 animate-spin" />
                          Bekor qilinmoqda...
                        </>
                      ) : (
                        <>
                          <ShieldAlertIcon className="size-4" />
                          Rozilikni bekor qilish
                        </>
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Rozilikni bekor qilasizmi?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Bu amal natijalaringizni ko'rish imkoniyatini o'chiradi. Qayta rozilik
                        berguningizcha sog'liq ma'lumotlaringizga kirib bo'lmaydi. Ma'lumotlar
                        o'chirilmaydi — faqat kirish cheklanadi.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleRevokeConsent}
                        className="bg-destructive text-white hover:bg-destructive/90"
                      >
                        Ha, bekor qilish
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}

            {!session?.hasConsent && (
              <Button onClick={() => setView("consent")} size="sm">
                <ShieldCheckIcon className="size-4" />
                Rozilik berish
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Reja */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CrownIcon className="size-4 text-amber-500" />
              Reja
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold">
                    {session?.plan === "PREMIUM" ? "Premium ✨" : "Bepul reja"}
                  </span>
                  {session?.plan === "PREMIUM" && (
                    <Badge className="bg-gold-gradient text-amber-950">Faol</Badge>
                  )}
                </div>
                {session?.plan === "PREMIUM" ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Amal qiladi: {session.planUntil ? formatDate(session.planUntil) : "Cheksiz"}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Bepul reja — 1 ta natija sharhlash cheklovi bor.
                  </p>
                )}
              </div>
              {session?.plan === "FREE" && (
                <Button
                  onClick={() => setView("subscription")}
                  className="bg-gold-gradient text-amber-950 hover:opacity-90"
                >
                  <CrownIcon className="size-4" />
                  Premiumga o'tish
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Xavfsizlik */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LogOutIcon className="size-4 text-primary" />
              Xavfsizlik
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? (
                <>
                  <Loader2Icon className="size-4 animate-spin" />
                  Chiqilmoqda...
                </>
              ) : (
                <>
                  <LogOutIcon className="size-4" />
                  Tizimdan chiqish
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Ma'lumotlar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DatabaseIcon className="size-4 text-primary" />
              Ma'lumotlar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Ma'lumotlaringiz O'zbekiston hududida saqlanadi (ZRU-547, VM-570).
            </p>
            <Separator className="my-3" />
            <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setView("legal-privacy")}>
              Maxfiylik siyosati
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
