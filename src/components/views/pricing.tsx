"use client";
// Pricing — Free vs Premium with UZS only
import * as React from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { formatUzs, PRICING } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Star,
  Users,
  Building2,
  Microscope,
  Sparkles,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const FREE_FEATURES = [
  "1 ta natijaning to'liq sharhi",
  "Rangli ko'rsatkichlar (🟢🟡🔴⚪)",
  "Asosiy tushuntirish (o'zbekcha)",
  "Aniq mutaxassisga yo'naltirish",
  "Rozilik va maxfiylik kafolati",
  "Tarixdan ko'rish (oxirgi 30 kun)",
];

const PREMIUM_FEATURES = [
  "Cheksiz natija tarixi va trendlar",
  "Cheksiz AI savol-javob",
  "Oilaviy profil (4 ta a'zo)",
  "Shifokorga tayyorgarlik cheklistlari",
  "Grafik va dinamika ko'rsatkichlari",
  "Prioritet qo'llab-quvvatlash (24 soat)",
  "Eslatmalar va takroriy tahlil monitoringi",
  "Export (PDF, shifokor uchun)",
];

export default function PricingView() {
  const { setView, session } = useApp();
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("monthly");

  const goCta = () => {
    if (session) setView("subscription");
    else setView("auth");
  };

  return (
    <article className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setView("landing")}
        className="mb-4 gap-1"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Bosh sahifa
      </Button>

      {/* Hero */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="mb-10 text-center"
      >
        <Badge className="mb-3 gap-1.5 bg-primary/10 text-primary">
          <Sparkles className="size-3" aria-hidden="true" />
          Narxlar
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Bepul boshlang. Premium — cheksiz.
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Hech qanday yashirin to&apos;lovlar yo&apos;q. Bepul rejada asosiy
          funksiyalar doimo bepul. Premium — faqat UZS, Payme/Click orqali.
        </p>
      </motion.div>

      {/* Billing toggle */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="mb-8 flex justify-center"
      >
        <div
          className="inline-flex rounded-full border bg-background p-1"
          role="group"
          aria-label="To'lov davri"
        >
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              billing === "monthly"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-pressed={billing === "monthly"}
          >
            Oylik
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              billing === "yearly"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-pressed={billing === "yearly"}
          >
            Yillik
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
              2 oy tejaladi
            </Badge>
          </button>
        </div>
      </motion.div>

      {/* Pricing cards */}
      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
        {/* Free */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="size-5 text-primary" aria-hidden="true" />
                Bepul
              </CardTitle>
              <CardDescription>Boshlash uchun — karta yo'q.</CardDescription>
              <div className="mt-2">
                <span className="text-4xl font-bold">0 so&apos;m</span>
                <span className="text-muted-foreground">/oy</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {FREE_FEATURES.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2 text-sm text-foreground/80"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setView(session ? "result-new" : "auth")}
              >
                {session ? "Yangi tahlil" : "Bepul boshlash"}
              </Button>
            </CardFooter>
          </Card>
        </motion.div>

        {/* Premium */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
        >
          <Card className="relative h-full overflow-hidden border-2 border-amber-300 bg-gradient-to-br from-amber-50/50 to-white shadow-lg dark:border-amber-700/60 dark:from-amber-950/20 dark:to-card">
            <div className="absolute inset-x-0 top-0 h-1 bg-gold-gradient" aria-hidden="true" />
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Star
                    className="size-5 text-amber-500"
                    aria-hidden="true"
                    fill="currentColor"
                  />
                  Premium
                </CardTitle>
                <Badge className="bg-gold-gradient text-amber-950">
                  Eng mashhur
                </Badge>
              </div>
              <CardDescription>Cheksiz imkoniyatlar.</CardDescription>
              <div className="mt-2">
                {billing === "monthly" ? (
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">
                      {formatUzs(PRICING.premiumMonthly)}
                    </span>
                    <span className="text-muted-foreground">/oy</span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold">
                        {formatUzs(PRICING.premiumYearly)}
                      </span>
                      <span className="text-muted-foreground">/yil</span>
                    </div>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      ~ {formatUzs(Math.round(PRICING.premiumYearly / 12))}/oy
                      sifatida — 2 oy tejaladi
                    </span>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {PREMIUM_FEATURES.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2 text-sm text-foreground/80"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-amber-500"
                      aria-hidden="true"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full bg-gold-gradient text-amber-950 hover:opacity-90"
                onClick={goCta}
              >
                {session ? "Premiumga o'tish" : "Bepul boshlash, Premium keyin"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      </div>

      {/* Payment methods */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="mt-8 text-center"
      >
        <p className="text-sm text-muted-foreground">
          To&apos;lov usullari:{" "}
          <span className="font-medium text-foreground">Payme</span> ·{" "}
          <span className="font-medium text-foreground">Click</span> ·{" "}
          <span className="font-medium text-foreground">Uzum Nasiya</span>{" "}
          (bo&apos;lib to&apos;lash). Faqat UZS.
        </p>
      </motion.div>

      {/* B2B note */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="mt-12"
      >
        <Card className="border-primary/20 bg-secondary/40">
          <CardContent className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 md:items-center md:p-8">
            <div>
              <Badge className="mb-2 gap-1.5 bg-primary/10 text-primary">
                <Building2 className="size-3" aria-hidden="true" />
                B2B
              </Badge>
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                Korxona yoki laboratoriya uchun
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                B2B (lab/korxona) uchun narx shartnoma asosida — hajmga qarab
                individual. Demo so&apos;rang.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
              <Button
                variant="outline"
                onClick={() => setView("labs-b2b")}
                className="gap-2"
              >
                <Microscope className="size-4" aria-hidden="true" />
                Laboratoriyalar
              </Button>
              <Button
                variant="outline"
                onClick={() => setView("corps-b2b")}
                className="gap-2"
              >
                <Building2 className="size-4" aria-hidden="true" />
                Korxonalar
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Bottom note */}
      <p className="mt-8 text-center text-xs text-muted-foreground">
        Barcha narxlar O&apos;zbekiston so&apos;mida (UZS) QQS bilan. Bu
        platforma tashxis emas — profilaktika vositasi.
      </p>
    </article>
  );
}
