"use client";
// Premium subscription — UZS only, Payme/Click/Uzum providers
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeftIcon,
  CheckIcon,
  SparklesIcon,
  ShieldCheckIcon,
  CreditCardIcon,
  Loader2Icon,
  InfinityIcon,
  UsersIcon,
  ListChecksIcon,
  BanIcon,
  TrendingUpIcon,
  BotIcon,
  ReceiptIcon,
} from "lucide-react";

import { useApp } from "@/lib/store";
import { api } from "@/lib/api-client";
import { PRICING, formatUzs, formatDate } from "@/lib/config";
import type { PayProvider, SessionUser } from "@/lib/types";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type Period = "monthly" | "yearly";

const VALUE_PROPS = [
  { icon: InfinityIcon, label: "Cheksiz natija sharhlash" },
  { icon: TrendingUpIcon, label: "Cheksiz sog'liq tarixi va trend" },
  { icon: BotIcon, label: "Cheksiz AI yordamchi savollari" },
  { icon: UsersIcon, label: "Oilaviy profil (5 ta a'zo)" },
  { icon: ListChecksIcon, label: "Shifokorga tayyorgarlik cheklistlari" },
  { icon: BanIcon, label: "Reklamasiz" },
];

const PROVIDERS: {
  key: PayProvider;
  label: string;
  color: string;
  text: string;
  hint: string;
}[] = [
  { key: "PAYME", label: "Payme", color: "bg-emerald-600", text: "text-white", hint: "Karta yoki Payme balance" },
  { key: "CLICK", label: "Click", color: "bg-sky-500", text: "text-white", hint: "Click ilovasi orqali" },
  { key: "UZUM", label: "Uzum", color: "bg-purple-600", text: "text-white", hint: "Uzum market ilovasi" },
];

export default function SubscriptionView() {
  const { session, setSession, setView } = useApp();
  const [period, setPeriod] = useState<Period>("yearly");
  const [provider, setProvider] = useState<PayProvider>("PAYME");
  const [loading, setLoading] = useState(false);

  const isPremium = session?.plan === "PREMIUM";

  async function handlePay() {
    setLoading(true);
    try {
      const resp = await api.post<{
        paymentId: string;
        mock: boolean;
        paid: boolean;
        message: string;
        session?: SessionUser;
      }>("/api/subscribe", { provider, period });

      // Refresh session (try response.session, else refetch /api/auth/me)
      if (resp.session) {
        setSession(resp.session);
      } else {
        try {
          const me = await api.get<{ session: SessionUser | null }>("/api/auth/me");
          if (me.session) setSession(me.session);
        } catch {
          /* ignore */
        }
      }

      if (resp.paid) {
        toast.success("✅ Premium faollashtirildi!");
        setView("cabinet");
      } else {
        toast.error(resp.message || "To'lov amalga oshmadi");
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "To'lov xatosi";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-6 md:py-10">
      <Button variant="ghost" size="sm" onClick={() => setView("cabinet")} className="mb-4">
        <ArrowLeftIcon className="size-4" />
        Kabinet
      </Button>

      {isPremium ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Card className="overflow-hidden border-amber-300">
            <div className="bg-gold-gradient px-6 py-8 text-amber-950 md:px-10">
              <div className="flex items-center gap-3">
                <SparklesIcon className="size-8" />
                <div>
                  <h1 className="text-2xl font-bold">Siz Premium foydalanuvchisiz ✨</h1>
                  <p className="mt-1 text-sm text-amber-900/80">
                    Cheksiz tahlil, trendlar va AI yordamchi — barchasi sizniki.
                  </p>
                </div>
              </div>
            </div>
            <CardContent className="space-y-4 p-6 md:p-8">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-lg border bg-card p-4">
                  <div className="text-xs text-muted-foreground">Joriy reja</div>
                  <div className="mt-1 text-lg font-semibold">Premium</div>
                </div>
                <div className="rounded-lg border bg-card p-4">
                  <div className="text-xs text-muted-foreground">Amal qiladi</div>
                  <div className="mt-1 text-lg font-semibold">
                    {session?.planUntil ? formatDate(session.planUntil) : "Cheksiz"}
                  </div>
                </div>
                <div className="col-span-2 rounded-lg border bg-card p-4 sm:col-span-1">
                  <div className="text-xs text-muted-foreground">Holat</div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                    <ShieldCheckIcon className="size-4" /> Faol
                  </div>
                </div>
              </div>
              <Alert className="border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/20">
                <ShieldCheckIcon className="size-4 text-emerald-700" />
                <AlertTitle className="text-emerald-900 dark:text-emerald-200">Rahmat!</AlertTitle>
                <AlertDescription className="text-emerald-900 dark:text-emerald-200">
                  Siz platformani qo'llab-quvvatlaysiz. To'lov tarixini boshqarish tez orada.
                </AlertDescription>
              </Alert>
              <Button variant="outline" onClick={() => setView("cabinet")}>
                Kabinetga qaytish
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight md:text-3xl">
              <SparklesIcon className="size-7 text-amber-500" />
              Premium obuna
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Cheksiz tahlil, to'liq tarix va AI yordamchi — barchasi bir oylik narxda.
            </p>
          </motion.div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Value props */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Premium bilan nimalar ochildi?</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {VALUE_PROPS.map((p) => (
                    <li key={p.label} className="flex items-center gap-3 text-sm">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <CheckIcon className="size-4" />
                      </span>
                      {p.label}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Plan + payment */}
            <div className="space-y-4 lg:col-span-3">
              {/* Plan cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  onClick={() => setPeriod("monthly")}
                  className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                    period === "monthly"
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <div className="text-sm text-muted-foreground">Oylik</div>
                  <div className="mt-1 text-2xl font-bold">{formatUzs(PRICING.premiumMonthly)}</div>
                  <div className="text-xs text-muted-foreground">/ oy</div>
                  {period === "monthly" && (
                    <span className="absolute right-3 top-3 inline-flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <CheckIcon className="size-3" />
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setPeriod("yearly")}
                  className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                    period === "yearly"
                      ? "border-amber-400 bg-amber-50/60 shadow-sm dark:bg-amber-950/20"
                      : "border-border hover:border-amber-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Yillik</span>
                    <Badge className="bg-gold-gradient text-amber-950">2 oy tejaladi</Badge>
                  </div>
                  <div className="mt-1 text-2xl font-bold">{formatUzs(PRICING.premiumYearly)}</div>
                  <div className="text-xs text-muted-foreground">/ yil</div>
                  {period === "yearly" && (
                    <span className="absolute right-3 top-3 inline-flex size-5 items-center justify-center rounded-full bg-amber-500 text-white">
                      <CheckIcon className="size-3" />
                    </span>
                  )}
                </button>
              </div>

              {/* Payment provider */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CreditCardIcon className="size-4 text-primary" />
                    To'lov usuli
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {PROVIDERS.map((p) => (
                      <button
                        key={p.key}
                        onClick={() => setProvider(p.key)}
                        className={`flex items-center gap-3 rounded-lg border-2 p-3 text-left transition-all ${
                          provider === p.key
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <div className={`flex size-10 shrink-0 items-center justify-center rounded-md font-bold ${p.color} ${p.text}`}>
                          {p.label.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium">{p.label}</div>
                          <div className="truncate text-xs text-muted-foreground">{p.hint}</div>
                        </div>
                        {provider === p.key && (
                          <CheckIcon className="size-4 text-primary" />
                        )}
                      </button>
                    ))}
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ReceiptIcon className="size-3.5" />
                    Invoys (korxonalar uchun) — alohida kelishiladi.
                  </p>
                </CardContent>
              </Card>

              {/* Pay button */}
              <div className="space-y-2">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handlePay}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2Icon className="size-4 animate-spin" />
                      To'lov kutilmoqda...
                    </>
                  ) : (
                    <>
                      <ShieldCheckIcon className="size-4" />
                      {period === "yearly"
                        ? `${formatUzs(PRICING.premiumYearly)} — yilga to'lash`
                        : `${formatUzs(PRICING.premiumMonthly)} — oyga to'lash`}
                    </>
                  )}
                </Button>

                <Alert className="border-border bg-muted/30">
                  <AlertDescription className="text-xs text-muted-foreground">
                    To'lov so'm (UZS) da. Xizmat Payme / Click / Uzum orqali amalga oshiriladi.{" "}
                    <strong className="font-medium text-foreground">Bu tibbiy xizmat emas.</strong>{" "}
                    Profilaktika va navigatsiya vositasi.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
