"use client";
// B2B landing for corporate wellness — anonymous aggregate, employee screening
import * as React from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { LeadForm } from "@/components/shared/lead-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Users,
  ShieldCheck,
  BarChart3,
  HeartPulse,
  Lock,
  Phone,
  Star,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const FEATURES = [
  {
    icon: BarChart3,
    title: "Anonim agregat dashboard",
    text: "Xodimlar salomatligi statistikasi — shaxsiy ma'lumotlarsiz, faqat trendlar. HR uchun strategik qarorlar.",
  },
  {
    icon: HeartPulse,
    title: "Profilaktik skrining",
    text: "Xodimlar uchun yillik tahlil skriningi — erta aniqlash, kasallik oldini olish.",
  },
  {
    icon: Lock,
    title: "Maxfiylik kafolati",
    text: "Hech bir xodimning shaxsiy natijasi korxonaga ko'rinmaydi — faqat umumiy statistika.",
  },
  {
    icon: ShieldCheck,
    title: "Mahsuldorlik o'sishi",
    text: "Sog'lom xodim = kam kasallik ta'tili, yuqori mahsuldorlik. Investitsiya qaytishi aniq.",
  },
];

const STEPS = [
  {
    num: "1",
    title: "Korporativ shartnoma",
    text: "Xodimlar soni va skrining hajmi bo'yicha individual shartnoma.",
  },
  {
    num: "2",
    title: "Tahlil kuponlari",
    text: "Har bir xodin uchun bepul tahlil kuponlari — laboratoriya bilan kelishilgan.",
  },
  {
    num: "3",
    title: "Anonim dashboard",
    text: "HR umumiy statistikani ko'radi — qaysi yo'nalishda profilaktika kerak.",
  },
];

export default function CorpsB2bView() {
  const setView = useApp((s) => s.setView);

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
      <motion.section
        initial="hidden"
        animate="visible"
        variants={stagger}
        className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-2 md:items-center"
      >
        <motion.div variants={fadeUp} className="flex flex-col gap-4">
          <Badge className="w-fit gap-1.5 bg-primary/10 text-primary">
            <Building2 className="size-3" aria-hidden="true" />
            Korxonalar uchun B2B
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Xodimlar salomatligi — korxona mahsuldorligi
          </h1>
          <p className="text-lg text-muted-foreground">
            Anonim agregat dashboard va profilaktik skrining. HR strategik
            qarorlar qabul qiladi, xodimlar sog&apos;lig&apos;i esa qoladi
            maxfiy.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={() => setView("auth")} className="gap-2">
              Demo so&apos;rash
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setView("pricing")}
            >
              Narxlar
            </Button>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="size-4" aria-hidden="true" />
            B2B bo&apos;lim: +998 93 643 77 02
          </p>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Card className="overflow-hidden shadow-lg">
            <CardHeader className="bg-primary/5 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <BarChart3 className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">HR Dashboard</CardTitle>
                    <CardDescription className="text-xs">Anonim · 2026-Q2</CardDescription>
                  </div>
                </div>
                <Badge className="bg-primary/10 text-primary">Anonim</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Skriningda qatnashgan", value: "248", trend: "+12%" },
                  { label: "E'tibor ko'rsatkichlar", value: "34", trend: "-8%" },
                  { label: "Profilaktika kerak", value: "12", trend: "-3%" },
                  { label: "Sog'lom natija", value: "85%", trend: "+5%" },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-lg border bg-card p-3"
                  >
                    <p className="text-xs text-muted-foreground">{kpi.label}</p>
                    <p className="mt-1 text-xl font-bold text-foreground">
                      {kpi.value}
                    </p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                      {kpi.trend}
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/30">
                <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
                  💡 Tavsiya (HR uchun)
                </p>
                <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                  D vitamini yetishmovchiligi trendi — vitamin dasturini
                  boshlash tavsiya etiladi.
                </p>
              </div>
              <p className="text-center text-[10px] text-muted-foreground">
                Hech bir xodinning shaxsiy natijasi ko&apos;rinmaydi
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.section>

      {/* Features */}
      <section className="mb-16">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="mb-8 text-center"
        >
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Nima beradi
          </h2>
          <p className="mt-2 text-muted-foreground">
            Korxona uchun strategik qiymat.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map((f) => (
            <motion.div key={f.title} variants={fadeUp}>
              <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardHeader>
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <f.icon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-lg">{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{f.text}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* How it works */}
      <section className="mb-16 bg-secondary/40 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
            className="mb-8 text-center"
          >
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Qanday ishlaydi
            </h2>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {STEPS.map((s) => (
              <motion.div key={s.num} variants={fadeUp}>
                <Card className="h-full">
                  <CardHeader>
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-xl font-bold text-primary">
                      {s.num}
                    </div>
                    <CardTitle className="text-lg">{s.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{s.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Lead form */}
      <section className="mb-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <Badge className="mb-3 gap-1.5 bg-primary/10 text-primary">
              <Star className="size-3" aria-hidden="true" fill="currentColor" />
              Demo so&apos;rash
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Korxonangiz uchun demo
            </h2>
            <p className="mt-2 text-muted-foreground">
              Xodimlar salomatligi dasturi bo&apos;yicha konsultatsiya va narx
              so&apos;rang.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Users className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                Korporativ paket narxi
              </li>
              <li className="flex items-start gap-2">
                <BarChart3 className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                Anonim dashboard ko&apos;rinishi
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                Maxfiylik va integratsiya hujjatlari
              </li>
            </ul>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <Card>
              <CardHeader>
                <CardTitle>Murojaat qoldirish</CardTitle>
                <CardDescription>
                  B2B menejer 1 ish kuni ichida bog&apos;lanadi.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LeadForm defaultType="CORP" compact />
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="text-center text-sm text-muted-foreground"
      >
        <p>
          Ma&apos;lumotlar O&apos;zbekiston hududida saqlanadi (ZRU-547, VM-570).
          Bu platforma tashxis emas — profilaktika vositasi.
        </p>
      </motion.div>
    </article>
  );
}
