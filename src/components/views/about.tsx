"use client";
// About page — mission, founders, partnership, principles
import * as React from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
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
  Heart,
  ShieldCheck,
  Microscope,
  Users,
  Target,
  Sparkles,
  Lock,
  CheckCircle2,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const FOUNDERS = [
  {
    name: "Asilbek Maxmudov",
    role: "Asoschi, CEO va CTO",
    bio: "AI va dasturiy injiniring bo'yicha mutaxassis. Loyihani boshidan boshigacha yakka o'zi ishlab chiqmoqda — g'oyadan tortib mahsulotgacha. Ilmiy halollik va guardrail tamoyillarini texnik jihatdan ta'minlaydi.",
    initials: "AM",
    color: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  },
];

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Ilmiy halollik",
    text: "Biz hech qachon aniqlay olmaydigan narsalarni (IQ, xarakter, umr) va'da qilmaymiz. 4 toifa orqali aniqlik darajasi aniq ko'rsatiladi.",
  },
  {
    icon: Lock,
    title: "Maxfiylik birinchi",
    text: "Sog'liq ma'lumoti eng maxfiy ma'lumotdir. O'zbekiston hududida saqlanadi, faqat rozilik bilan qayda ishlanadi.",
  },
  {
    icon: Heart,
    title: "Inson markazida",
    text: "Texnologiya odamlar uchun. Har bir tahlil ortida inson bor — uning tushunishi, sog'ligi va ishonchi.",
  },
  {
    icon: Microscope,
    title: "Tashxis emas, profilaktika",
    text: "Biz shifokor o'rnini bosmaymiz. Biz sodda tushuntiramiz va to'g'ri mutaxassisga yo'naltiramiz.",
  },
];

export default function AboutView() {
  const setView = useApp((s) => s.setView);

  return (
    <article className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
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
        variants={fadeUp}
        className="mb-12 text-center"
      >
        <Badge className="mb-3 gap-1.5 bg-primary/10 text-primary">
          <Sparkles className="size-3" aria-hidden="true" />
          Biz haqimizda
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
          O&apos;zbekiston uchun{" "}
          <span className="text-primary">sog&apos;liq navigatsiyasi</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Milliy Genom — bu tahlil natijalarini sodda o&apos;zbek tilida
          tushuntiruvchi profilaktika platformasi. Biz shifokor o&apos;rnini
          bosmaymiz — biz yo&apos;naltiramiz.
        </p>
      </motion.section>

      {/* Mission */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="mb-12"
      >
        <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 via-teal-50/40 to-emerald-50/30 dark:from-primary/15 dark:via-teal-950/30 dark:to-emerald-950/20">
          <CardContent className="grid grid-cols-1 gap-6 p-6 md:grid-cols-[auto_1fr] md:items-center md:p-8">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Target className="size-8" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                Bizning vazifamiz
              </h2>
              <p className="mt-2 text-muted-foreground">
                Har bir o&apos;zbekistonlik o&apos;z tahlil natijasini
                tushunsin, qaysi shifokorga borishini bilsin va erta
                profilaktika orqali sog&apos;lig&apos;ini saqlasin. Bu —
                tashxis emas, bu donolik.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {/* Founders */}
      <section className="mb-12">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="mb-8 text-center"
        >
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Asoschilar
          </h2>
          <p className="mt-2 text-muted-foreground">
            Vazifani amalga oshirayotgan jamoa.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="mx-auto grid max-w-md grid-cols-1 gap-6"
        >
          {FOUNDERS.map((f) => (
            <motion.div key={f.name} variants={fadeUp}>
              <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex size-16 items-center justify-center rounded-2xl text-xl font-bold ${f.color}`}
                    >
                      {f.initials}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{f.name}</CardTitle>
                      <CardDescription>{f.role}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {f.bio}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Partnership */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="mb-12"
      >
        <Card className="border-primary/20">
          <CardHeader>
            <Badge className="w-fit gap-1.5 bg-primary/10 text-primary">
              <Users className="size-3" aria-hidden="true" />
              Hamkorlik
            </Badge>
            <CardTitle className="text-2xl">
              Alpha M va ATMU Qarshi bilan hamkorlik
            </CardTitle>
            <CardDescription>
              Pilot dastur doirasida ilmiy hamkorlik.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Hozirda <span className="font-medium text-foreground">Alpha M</span>{" "}
              kompanyasi va{" "}
              <span className="font-medium text-foreground">
                O&apos;zbekiston Tibbiyot Akademiyasi Qarshi filiali (ATMU
                Qarshi)
              </span>{" "}
              bilan birga pilot dasturi olib borilmoqda.
            </p>
            <p>
              Dastur doirasida 20-30 foydalanuvchi real muhitda
              platformadan foydalanmoqda. Ularning fikr-mulohazalari asosida
              mahsulot takomillashmoqda.
            </p>
            <p>
              Hamkorlikning asosiy maqsadi — tibbiy ko&apos;rsatkichlar
              bazasini O&apos;zbekiston populyatsiyasi uchun moslashtirish va
              ilmiy halollik standartlarini saqlash.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Badge variant="outline" className="gap-1">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Pilot 2026
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Microscope className="size-3" aria-hidden="true" />
                Ilmiy hamkorlik
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Users className="size-3" aria-hidden="true" />
                20-30 foydalanuvchi
              </Badge>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {/* Principles */}
      <section className="mb-12">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="mb-8 text-center"
        >
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Bizning tamoyillarimiz
          </h2>
          <p className="mt-2 text-muted-foreground">
            4 asosiy qoida — barcha qarorlarimizning markazida.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2"
        >
          {PRINCIPLES.map((p) => (
            <motion.div key={p.title} variants={fadeUp}>
              <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardHeader>
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <p.icon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-lg">{p.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{p.text}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Tashxis emas principle */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="mb-12"
      >
        <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
              <ShieldCheck className="size-7" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Bu tashxis emas
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Bu ibora — bizning asosiy tamoyilimiz. AI hech qachon tibbiy
              tashxis qo&apos;ymaydi, dori tavsiya qilmaydi, davolash rejemi
              taklif qilmaydi. Biz faqat sodda tushuntiramiz va to&apos;g&apos;ri
              shifokorga yo&apos;naltiramiz. Har qanday sog&apos;liq qarori
              uchun malakali shifokorga murojaat qiling.
            </p>
          </CardContent>
        </Card>
      </motion.section>

      {/* CTA */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="text-center"
      >
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight">
              Bizning vazifamizga qo&apos;shiling
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Bepul boshlang — beta dasturida 3 oy Premium bepul. Yoki B2B
              hamkorlik bo&apos;yicha bog&apos;laning.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => setView("auth")} className="gap-2">
                Bepul boshlash
              </Button>
              <Button variant="outline" onClick={() => setView("labs-b2b")}>
                B2B hamkorlik
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </article>
  );
}
