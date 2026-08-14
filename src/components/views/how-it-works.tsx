"use client";
// How it works — expanded 3-step flow + guardrail + categories + FAQ subset
import * as React from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { CATEGORY_INFO, FLAG_INFO } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  Brain,
  Stethoscope,
  ShieldCheck,
  FileSearch,
  Filter,
  Sparkles,
  CheckCircle2,
  HeartPulse,
  CircleHelp,
  Lock,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const STEPS = [
  {
    num: "1",
    icon: Upload,
    title: "Yuklash",
    short: "PDF/rasm yoki qo'lda kiriting",
    color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
    points: [
      "PDF formatidagi tahlil varaqasini yuklang (25 MB gacha)",
      "Rasm (JPG/PNG/WEBP) — OCR avtomatik o'qiydi",
      "Yoki ko'rsatkichlarni qo'lda kiriting (tez variant)",
      "Fayl O'zbekiston serveriga yuklanadi, shifrlangan saqlanadi",
    ],
  },
  {
    num: "2",
    icon: Brain,
    title: "Tushunish",
    short: "AI norma bilan solishtiradi va rang beradi",
    color: "bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
    points: [
      "Har bir ko'rsatkich norma chegarasi bilan solishtiriladi",
      "4 rangli bayroq: 🟢 norma · 🟡 e'tibor · 🔴 muhim · ⚪ qo'shimcha",
      "Sodda o'zbek tilida tushuntiriladi — tibbiy atamalarsiz",
      "AI bilim bazasidan oladi, o'zidan to'qimaydi",
    ],
  },
  {
    num: "3",
    icon: Stethoscope,
    title: "Yo'naltirish",
    short: "Qaysi shifokor, qanday qo'shimcha tekshiruv",
    color: "bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400",
    points: [
      "Aniq mutaxassis: kardiolog, endokrinolog, gematolog va h.k.",
      "Qo'shimcha tekshiruvlar tavsiyalari (faqat ma'lumot uchun)",
      "Shifokorga tayyorgarlik cheklisti (Premium)",
      "Shifokor bilan maslahatning ahamiyati — har safar eslatiladi",
    ],
  },
];

const FAQ_SUBSET = [
  {
    q: "Bu tashxis qo'yadimi?",
    a: "Yo'q. Bu platforma profilaktika va navigatsiya vositasi. AI hech qachon tashxis yoki dori tavsiyasi bermaydi — natijalarni shifokoringiz bilan muhokama qiling.",
  },
  {
    q: "AI o'zidan javob to'qiydimi?",
    a: "Yo'q. AI javoblari ixtisoslashgan bilim bazasidan olinadi va guardrail filtrlaydi. Hech qanday tasodifiy ma'lumot yoki va'da yo'q.",
  },
  {
    q: "Ma'lumotim qayerda saqlanadi?",
    a: "O'zbekiston hududida. ZRU-547 va VM-570 qarorlariga muvofiq, barcha sog'liq ma'lumotlari respublika serverlarida saqlanadi.",
  },
];

export default function HowItWorksView() {
  const { setView, session } = useApp();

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
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="mb-12 text-center"
      >
        <Badge className="mb-3 gap-1.5 bg-primary/10 text-primary">
          <Sparkles className="size-3" aria-hidden="true" />
          Qanday ishlaydi
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Uch oddiy qadam: yuklang, tushuning, yo&apos;naltiring
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          AI tahlil natijangizni sodda o&apos;zbek tilida sharhlaydi va aniq
          keyingi qadamni beradi. Bu tashxis emas — profilaktika vositasi.
        </p>
      </motion.div>

      {/* 3 steps — detailed */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={stagger}
        className="grid grid-cols-1 gap-6 md:grid-cols-3"
      >
        {STEPS.map((step) => (
          <motion.div key={step.num} variants={fadeUp}>
            <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-12 items-center justify-center rounded-2xl font-bold text-xl ${step.color}`}
                  >
                    {step.num}
                  </div>
                  <step.icon className="size-6 text-primary" aria-hidden="true" />
                </div>
                <CardTitle className="mt-2 text-xl">{step.title}</CardTitle>
                <CardDescription>{step.short}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {step.points.map((p) => (
                    <li
                      key={p}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Visual flow diagram */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="my-12"
      >
        <Card className="overflow-hidden border-primary/20">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
              {[
                { icon: Upload, label: "Tahlil varaqasi", sub: "PDF / rasm / qo'lda" },
                { icon: FileSearch, label: "AI tahlil", sub: "Bilim bazasi + norma" },
                { icon: Filter, label: "Guardrail filtri", sub: "Tashxis so'zlari bloklanadi" },
                { icon: Stethoscope, label: "Sizga natija", sub: "Rang + keyingi qadam" },
              ].map((node, i, arr) => (
                <React.Fragment key={node.label}>
                  <div className="flex flex-1 flex-col items-center gap-2 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <node.icon className="size-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {node.label}
                      </p>
                      <p className="text-xs text-muted-foreground">{node.sub}</p>
                    </div>
                  </div>
                  {i < arr.length - 1 && (
                    <ArrowRight
                      className="hidden size-5 shrink-0 text-muted-foreground md:block"
                      aria-hidden="true"
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Guardrail explanation */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="mb-12"
      >
        <div className="mb-6 text-center">
          <Badge className="mb-2 gap-1.5 bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
            <ShieldCheck className="size-3" aria-hidden="true" />
            Guardrail — xavfsizlik filtr
          </Badge>
          <h2 className="text-2xl font-bold tracking-tight">
            AI nima qilmaydi
          </h2>
          <p className="mt-2 text-muted-foreground">
            Guardrail — bu AI javoblarini filtrlovchi mexanizm. U tibbiy
            mas'uliyatni cheklaydi.
          </p>
        </div>

        <Card className="border-rose-200 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/20">
          <CardContent className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 md:p-8">
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-400">
                <span aria-hidden="true">🚫</span> Bloklanadi
              </h3>
              <ul className="space-y-2 text-sm text-foreground/80">
                {[
                  "Tashxis qo'yish (\"sizda ... kasalligi bor\")",
                  "Dori tavsiyasi (\"... tabletkadan iching\")",
                  "Dozani ko'rsatish",
                  "Davolash rejemi taklif qilish",
                  "\"Sog'lomsiz\" degan mutlaq da'vo",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <span className="mt-0.5 text-rose-500" aria-hidden="true">
                      ✗
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
                <span aria-hidden="true">✓</span> Ruxsat beriladi
              </h3>
              <ul className="space-y-2 text-sm text-foreground/80">
                {[
                  "Norma bilan solishtirish va rang berish",
                  "Sodda o'zbekcha tushuntirish",
                  "Qaysi shifokorga borish kerak",
                  "Qo'shimcha tekshiruv tavsiyalari (faqat ma'lumot)",
                  "\"Shifokor bilan maslahatlashing\" eslatmasi",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {/* Categories deep dive */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="mb-12"
      >
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-tight">
            4 toifa ilmiy halollik — batafsil
          </h2>
          <p className="mt-2 text-muted-foreground">
            Har bir ko&apos;rsatkich aniqlik darajasiga ko&apos;ra
            tasniflanadi.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {([
            { key: "A" as const, icon: CheckCircle2, accent: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/30", border: "border-emerald-200 dark:border-emerald-900/60", examples: "Gemoglobin (HGB), TSH, D vitamini, Ferritin, B12" },
            { key: "B" as const, icon: HeartPulse, accent: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30", border: "border-amber-200 dark:border-amber-900/60", examples: "Glyukoza (GLU), Xolesterin (CHOL, HDL, LDL)" },
            { key: "C" as const, icon: CircleHelp, accent: "text-slate-600 dark:text-slate-400", bg: "bg-slate-50 dark:bg-slate-800/30", border: "border-slate-200 dark:border-slate-700/60", examples: "Yarim tahlil, qisman ma'lumot, kontekstsiz ko'rsatkich" },
            { key: "D" as const, icon: Lock, accent: "text-rose-600 dark:text-rose-400", bg: "bg-rose-50 dark:bg-rose-950/30", border: "border-rose-200 dark:border-rose-900/60", examples: "IQ, xarakter, umr ko'rish, genetik kasallik ehtimoli" },
          ]).map((cat) => {
            const info = CATEGORY_INFO[cat.key];
            const flag = FLAG_INFO[info.flag];
            return (
              <Card
                key={cat.key}
                className={`${cat.border} ${cat.bg} transition-all hover:-translate-y-1 hover:shadow-lg`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex size-10 items-center justify-center rounded-xl ${cat.bg} ${cat.accent}`}>
                        <cat.icon className="size-5" aria-hidden="true" />
                      </div>
                      <div>
                        <CardTitle className={`text-lg ${cat.accent}`}>
                          Toifa {cat.key}: {info.label}
                        </CardTitle>
                        <CardDescription>{flag.emoji} {info.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm font-medium text-foreground/80">
                    Misollar:
                  </p>
                  <p className="text-sm text-muted-foreground">{cat.examples}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </motion.section>

      {/* FAQ subset */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="mb-12"
      >
        <h2 className="mb-6 text-center text-2xl font-bold tracking-tight">
          Tez-tez so&apos;raladigan savollar
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {FAQ_SUBSET.map((item, idx) => (
            <AccordionItem key={idx} value={`item-${idx}`}>
              <AccordionTrigger className="text-left text-base font-medium">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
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
              Tayyormisiz?
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Bepul boshlang — 1 ta natija sharhi bepul. Ro&apos;yxatdan
              o&apos;tish 1 daqiqa.
            </p>
            <Button
              size="lg"
              onClick={() => setView(session ? "result-new" : "auth")}
              className="gap-2"
            >
              {session ? "Yangi tahlil" : "Bepul boshlash"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </article>
  );
}
