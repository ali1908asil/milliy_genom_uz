"use client";
// B2B landing for laboratories — white-label result page, retention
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
  Microscope,
  Users,
  TrendingUp,
  Palette,
  ShieldCheck,
  Phone,
  Repeat,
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

const VALUES = [
  {
    icon: Palette,
    title: "White-label natija",
    text: "Tahlil natijasi sahifasi sizning brendingiz ostida — bemor o'z laboratoriyangizdan kelgan deb hisoblaydi.",
  },
  {
    icon: Repeat,
    title: "Bemor sodiqligi",
    text: "Bemor natijani tushunadi va keyingi tahlil uchun ham sizning laboratoriyangizga qaytadi — qayta murojaat ko'payadi.",
  },
  {
    icon: TrendingUp,
    title: "Ko'proq buyurtma",
    text: "AI qo'shimcha tekshiruv tavsiyalari bemorga sizning katalogingizdan qo'shimcha tahlillar buyurtma qilishni rag'batlantiradi.",
  },
  {
    icon: ShieldCheck,
    title: "Ishonch va brend",
    text: "Sog'liq ma'lumotini sodda tushuntirish — sizning laboratoriyangizni ishonchli va zamonaviy qiladi.",
  },
];

const STEPS = [
  {
    num: "1",
    title: "Hamkorlik shartnomasi",
    text: "Laboratoriyangiz bilan API shartnoma tuziladi — narx hajmga qarab.",
  },
  {
    num: "2",
    title: "API integratsiya",
    text: "Tahlil natijalari avtomatik yuboriladi — bemor SMS orqali havola oladi.",
  },
  {
    num: "3",
    title: "White-label sahifa",
    text: "Bemor sizning brendingiz ostida natijani ko'radi — sodda o'zbek tilida.",
  },
];

export default function LabsB2bView() {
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
            <Microscope className="size-3" aria-hidden="true" />
            Laboratoriyalar uchun B2B
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Bemorlaringiz tahlilni tushunsin — sizning brendingiz ostida
          </h1>
          <p className="text-lg text-muted-foreground">
            White-label natija sahifasi: bemor sizning laboratoriyangizdan
            kelgan tahlilni sodda o&apos;zbek tilida tushunadi, qaysi
            shifokorga borishini biladi va yana qaytadi.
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
                    <Microscope className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">Sizning laboratoriyangiz</CardTitle>
                    <CardDescription className="text-xs">White-label natija</CardDescription>
                  </div>
                </div>
                <Badge className="bg-primary/10 text-primary">Brendingiz</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 p-4">
              {[
                { code: "HGB", name: "Gemoglobin", value: "142 g/L", flag: "🟢", label: "Norma" },
                { code: "GLU", name: "Glyukoza", value: "6.4 mmol/L", flag: "🟡", label: "E'tibor" },
                { code: "TSH", name: "TSH", value: "4.8 mIU/L", flag: "🔴", label: "Muhim" },
              ].map((m) => (
                <div
                  key={m.code}
                  className="flex items-center justify-between rounded-lg border bg-card px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true">{m.flag}</span>
                    <div>
                      <p className="text-sm font-medium leading-tight">{m.name}</p>
                      <p className="text-[11px] text-muted-foreground">{m.code}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{m.value}</p>
                    <p className="text-[11px] text-muted-foreground">{m.label}</p>
                  </div>
                </div>
              ))}
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/30">
                <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
                  💡 AI tavsiyasi (brendingiz ostida)
                </p>
                <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                  TSH biroz yuqori — endokrinolog bilan maslahatlashing.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.section>

      {/* Value props */}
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
            Laboratoriyangiz uchun aniq qiymat.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {VALUES.map((v) => (
            <motion.div key={v.title} variants={fadeUp}>
              <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardHeader>
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <v.icon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-lg">{v.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{v.text}</p>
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
              Laboratoriyangiz uchun demo
            </h2>
            <p className="mt-2 text-muted-foreground">
              Ma&apos;lumot oling, narx so&apos;rang yoki integratsiya
              bo&apos;yicha maslahat — biz siz bilan bog&apos;lanamiz.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Users className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                Bepul konsultatsiya
              </li>
              <li className="flex items-start gap-2">
                <Microscope className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                White-label ko&apos;rinish namunasi
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                Integratsiya va API hujjatlari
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
                <LeadForm defaultType="LAB" compact />
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Bottom trust */}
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
