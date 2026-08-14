"use client";
// Landing page — public entry view per spec §8.1
import * as React from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { CATEGORY_INFO, FLAG_INFO } from "@/lib/types";
import { CONSENT_VERSION, formatUzs, PRICING } from "@/lib/config";
import { LeadForm } from "@/components/shared/lead-form";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Upload,
  Brain,
  Stethoscope,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Database,
  Lock,
  Phone,
  Send,
  CheckCircle2,
  Star,
  HeartPulse,
  CircleHelp,
  Microscope,
  Users,
} from "lucide-react";

// Animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

// 4 categories of scientific honesty
const CATEGORIES = [
  {
    key: "A" as const,
    icon: CheckCircle2,
    title: "Aniq (99%+)",
    color:
      "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30",
    accent: "text-emerald-600 dark:text-emerald-400",
    examples: "Gemoglobin · TSH · D vitamini",
    text: "Laboratoriya aniqligi yuqori — norma chegarasi aniq.",
  },
  {
    key: "B" as const,
    icon: HeartPulse,
    title: "Xavf darajasi",
    color:
      "border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30",
    accent: "text-amber-600 dark:text-amber-400",
    examples: "Glyukoza · Xolesterin",
    text: "Statistik ehtimol — shifokor auditi tavsiya etiladi.",
  },
  {
    key: "C" as const,
    icon: CircleHelp,
    title: "Qo'shimcha tekshiruv",
    color:
      "border-slate-200 bg-slate-50 dark:border-slate-700/60 dark:bg-slate-800/30",
    accent: "text-slate-600 dark:text-slate-400",
    examples: "Qisman ma'lumot",
    text: "To'liq tahlil uchun qo'shimcha tekshiruv kerak.",
  },
  {
    key: "D" as const,
    icon: ShieldCheck,
    title: "Aniqlanmaydi",
    color:
      "border-rose-200 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/30",
    accent: "text-rose-600 dark:text-rose-400",
    examples: "IQ · Xarakter · Umr",
    text: "Hech qachon va'da qilinmaydi — ilmiy halollik.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Bu tashxis qo'yadimi?",
    a: "Yo'q. Bu platforma profilaktika va navigatsiya vositasi. AI hech qachon tashxis yoki dori tavsiyasi bermaydi — natijalarni shifokoringiz bilan muhokama qiling.",
  },
  {
    q: "Ma'lumotim qayerda saqlanadi?",
    a: "O'zbekiston hududida. ZRU-547 va VM-570 qarorlariga muvofiq, barcha sog'liq ma'lumotlari respublika serverlarida saqlanadi va uchinchi shaxslarga uzatilmaydi.",
  },
  {
    q: "AI o'zidan javob to'qiydimi?",
    a: "Yo'q. AI javoblari ixtisoslashgan bilim bazasidan olinadi va guardrail filtrlaydi. Hech qanday tasodifiy ma'lumot yoki va'da yo'q — faqat tasdiqlangan tibbiy ko'rsatkichlar.",
  },
  {
    q: "Qanday shifokorga borishim kerak?",
    a: "Har bir ko'rsatkich bo'yicha aniq yo'naltirish beramiz: qaysi mutaxassis (kardiolog, endokrinolog, gematolog va h.k.), qanday qo'shimcha tekshiruv va qachon murojaat qilish kerak.",
  },
  {
    q: "Bepul cheklovi bormi?",
    a: "Ha. Bepul rejada 1 ta natijaning to'liq sharhini olasiz. Premium rejada cheksiz tarix, trend, AI savol va oilaviy profil mavjud — oyiga 49 000 so'm.",
  },
  {
    q: "Laboratoriya hamkorlari qanday ishlaydi?",
    a: "Hamkor laboratoriyalar white-label natija tajribasini oladi: ularning brendi ostida, bemor o'z tahlilini sodda o'zbek tilida tushunadi va qayta murojaat ehtimoli oshadi.",
  },
];

export default function LandingView() {
  const { session, setView } = useApp();
  const [betaOpen, setBetaOpen] = React.useState(false);

  const goAuthOrResult = () => {
    if (session) setView("result-new");
    else setView("auth");
  };

  return (
    <div className="flex flex-col">
      {/* ───────────────────────── 1. HERO ───────────────────────── */}
      <section
        className="relative overflow-hidden"
        aria-labelledby="hero-title"
      >
        {/* Teal gradient bg + grid */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-teal-50 to-emerald-50 dark:from-primary/20 dark:via-teal-950/30 dark:to-emerald-950/20" />
        <div className="absolute inset-0 -z-10 bg-grid-teal opacity-70" />
        {/* Decorative blobs */}
        <div
          className="pointer-events-none absolute -right-32 -top-32 -z-10 size-96 rounded-full bg-primary/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-32 -z-10 size-96 rounded-full bg-emerald-400/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="flex flex-col gap-6"
          >
            <motion.div variants={fadeUp}>
              <Badge className="w-fit gap-1.5 bg-primary/10 text-primary hover:bg-primary/15">
                <Sparkles className="size-3" aria-hidden="true" />
                O&apos;zbekiston uchun · ZRU-547
              </Badge>
            </motion.div>
            <motion.h1
              id="hero-title"
              variants={fadeUp}
              className="text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl"
            >
              Tahlil natijalaringizni sodda o&apos;zbek tilida{" "}
              <span className="text-primary">tushuning</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="max-w-xl text-pretty text-base text-muted-foreground sm:text-lg"
            >
              AI yordamida rangli sharh va to&apos;g&apos;ri shifokorga
              yo&apos;naltirish. Profilaktika va navigatsiya — bu tashxis emas.
            </motion.p>
            <motion.div
              variants={fadeUp}
              className="flex flex-wrap items-center gap-3"
            >
              <Button
                size="lg"
                onClick={goAuthOrResult}
                className="gap-2"
              >
                Bepul tekshirish
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setView("how-it-works")}
              >
                Qanday ishlaydi
              </Button>
            </motion.div>
            <motion.p
              variants={fadeUp}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground"
            >
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true">🇺🇿</span> O&apos;zbekiston uchun
              </span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true">📱</span> Telegram
              </span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true">🔒</span> Ma&apos;lumotlar UZ da
                saqlanadi
              </span>
            </motion.p>
          </motion.div>

          {/* Hero visual — sample result preview card */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="relative"
          >
            <HeroPreviewCard />
          </motion.div>
        </div>
      </section>

      {/* ───────────────────────── 2. MUAMMO / YECHIM ───────────────────────── */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="mb-10 text-center"
        >
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Muammo va yechim
          </h2>
          <p className="mt-2 text-muted-foreground">
            Tahlil varaqasidagi raqamlar tushunarsiz bo'lishi oddiy holat —
            biz uni sodda qilamiz.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Problem */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <Card className="h-full border-rose-200 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-10 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                    <CircleHelp className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle>Muammo</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  Tahlil varaqasidagi raqamlarni tushunmaysizmi? Norma chegarasi
                  qayerda?
                </p>
                <p>Qaysi shifokorga borish kerak — aniq emas.</p>
                <p>
                  Vaqt yo&apos;qotiladi, keraksiz navbat va qayta tahlil —
                  bemor chalkashib qoladi.
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Solution */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <Card className="h-full border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                    <Sparkles className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle>Yechim</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  Bizning AI tahlilingizni sodda o&apos;zbek tilida sharhlaydi,
                  har ko'rsatkichni rang bilan belgilaydi.
                </p>
                <p>
                  🟢 🟡 🔴 ⚪ — har biri aniq ma&apos;nosi bilan. Va aniq
                  &quot;keyingi qadam&quot; beradi.
                </p>
                <p className="font-medium text-foreground">
                  Profilaktika va navigatsiya — tashxis emas.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* ───────────────────────── 3. QANDAY ISHLAYDI ───────────────────────── */}
      <section className="bg-secondary/40 py-16 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
            className="mb-10 text-center"
          >
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Qanday ishlaydi
            </h2>
            <p className="mt-2 text-muted-foreground">
              Uch oddiy qadam — yuklash, tushunish, yo&apos;naltirish.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {[
              {
                num: "1",
                icon: Upload,
                title: "Yuklang",
                text: "PDF yoki rasm ko'rinishidagi tahlil varaqasini yuklang yoki ko'rsatkichlarni qo'lda kiriting.",
              },
              {
                num: "2",
                icon: Brain,
                title: "Tushuning",
                text: "AI norma bilan solishtiradi, har ko'rsatkichga rang beradi va sodda o'zbek tilida tushuntiradi.",
              },
              {
                num: "3",
                icon: Stethoscope,
                title: "Yo'naltirish",
                text: "Qaysi shifokorga borish, qanday qo'shimcha tekshiruv va qachon murojaat qilish — aniq ko'rsatiladi.",
              },
            ].map((step) => (
              <motion.div key={step.num} variants={fadeUp}>
                <Card className="group h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-xl font-bold text-primary">
                        {step.num}
                      </div>
                      <step.icon
                        className="size-6 text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <CardTitle className="mt-2 text-xl">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {step.text}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
            className="mt-8 text-center"
          >
            <Button variant="outline" onClick={() => setView("how-it-works")}>
              Batafsil ko&apos;rish
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ───────────────────────── 4. 4 TOIFA ILMIY HALOLLIK ───────────────────────── */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="mb-10 text-center"
        >
          <Badge className="mb-3 gap-1.5 bg-primary/10 text-primary">
            <Microscope className="size-3" aria-hidden="true" />
            Asosiy farqi
          </Badge>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            4 toifa ilmiy halollik
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">
            Har bir ko'rsatkich aniqlik darajasiga ko'ra toifaga ajratiladi. Bu
            — bizning asosiy farqimiz: biz va&apos;da qilmaymiz, biz
            tushuntiramiz.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {CATEGORIES.map((cat) => {
            const info = CATEGORY_INFO[cat.key];
            const flag = FLAG_INFO[info.flag];
            return (
              <motion.div key={cat.key} variants={fadeUp}>
                <Card
                  className={`group h-full ${cat.color} transition-all hover:-translate-y-1 hover:shadow-lg`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className={`gap-1 ${cat.accent} border-current`}
                      >
                        <span aria-hidden="true">{flag.emoji}</span>
                        Toifa {cat.key}
                      </Badge>
                      <cat.icon
                        className={`size-5 ${cat.accent}`}
                        aria-hidden="true"
                      />
                    </div>
                    <CardTitle className={`text-lg ${cat.accent}`}>
                      {cat.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {cat.text}
                    </p>
                    <p className="text-xs font-medium text-foreground/80">
                      {cat.examples}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mt-6 text-center text-sm text-muted-foreground"
        >
          🔬 Toifa D — IQ, xarakter, umr ko'rish — hech qachon va'da
          qilinmaydi. Bu ilmiy halollik.
        </motion.p>
      </section>

      {/* ───────────────────────── 5. FREEMIUM ───────────────────────── */}
      <section className="bg-secondary/40 py-16 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
            className="mb-10 text-center"
          >
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Narxlar
            </h2>
            <p className="mt-2 text-muted-foreground">
              Bepul boshlang. Premium — cheksiz imkoniyatlar.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:max-w-4xl md:mx-auto">
            {/* Free */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              variants={fadeUp}
            >
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="size-5 text-primary" aria-hidden="true" />
                    Bepul
                  </CardTitle>
                  <CardDescription>
                    Boshlash uchun — karta talab qilinmaydi.
                  </CardDescription>
                  <div className="mt-2">
                    <span className="text-3xl font-bold">0 so&apos;m</span>
                    <span className="text-muted-foreground">/oy</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    "1 ta natijaning to'liq sharhi",
                    "Rangli ko'rsatkichlar (🟢🟡🔴⚪)",
                    "Asosiy tushuntirish (o'zbekcha)",
                    "Rozilik va maxfiylik kafolati",
                  ].map((f) => (
                    <div
                      key={f}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-emerald-500"
                        aria-hidden="true"
                      />
                      <span>{f}</span>
                    </div>
                  ))}
                </CardContent>
                <CardFooter>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={goAuthOrResult}
                  >
                    Bepul boshlash
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>

            {/* Premium */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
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
                  <CardDescription>
                    Cheksiz imkoniyatlar — oila va shifokorlar uchun.
                  </CardDescription>
                  <div className="mt-2">
                    <span className="text-3xl font-bold">
                      {formatUzs(PRICING.premiumMonthly)}
                    </span>
                    <span className="text-muted-foreground">/oy</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    "Cheksiz natija tarixi va trendlar",
                    "Cheksiz AI savol-javob",
                    "Oilaviy profil (4 ta a'zo)",
                    "Shifokorga tayyorgarlik cheklistlari",
                    "Prioritet qo'llab-quvvatlash",
                  ].map((f) => (
                    <div
                      key={f}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-amber-500"
                        aria-hidden="true"
                      />
                      <span>{f}</span>
                    </div>
                  ))}
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full bg-gold-gradient text-amber-950 hover:opacity-90"
                    onClick={() => setView(session ? "subscription" : "pricing")}
                  >
                    Premiumga o&apos;tish
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── 6. BETA DASTURI ───────────────────────── */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
        >
          <Card className="relative overflow-hidden border-primary/30 bg-gradient-to-br from-primary/5 via-teal-50/50 to-emerald-50/50 dark:from-primary/15 dark:via-teal-950/30 dark:to-emerald-950/20">
            <div className="absolute -right-20 -top-20 size-64 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
            <CardContent className="relative flex flex-col items-start gap-6 p-6 md:flex-row md:items-center md:p-8">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-3xl">
                🎯
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                  Beta dasturi ishtirokchilari
                </h2>
                <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                  Hozirda ATMU Qarshi bilan birga 20-30 foydalanuvchi pilot
                  dasturida. Siz ham beta ishtirokchisi bo&apos;ling —{" "}
                  <span className="font-semibold text-foreground">
                    bepul premium 3 oyga
                  </span>
                  .
                </p>
              </div>
              <div className="flex w-full shrink-0 flex-col gap-2 md:w-auto">
                <Dialog open={betaOpen} onOpenChange={setBetaOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="gap-2">
                      Beta qo&apos;shilish
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Beta dasturiga qo&apos;shilish</DialogTitle>
                      <DialogDescription>
                        Ma&apos;lumotlaringizni qoldiring — biz siz bilan
                        bog&apos;lanamiz va bepul premium faollashtiramiz.
                      </DialogDescription>
                    </DialogHeader>
                    <LeadForm defaultType="USER" compact />
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </section>

      {/* ───────────────────────── 7. HUQUQIY ISHONCH ───────────────────────── */}
      <section className="bg-secondary/40 py-16 md:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
            className="mb-10 text-center"
          >
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Huquqiy ishonch
            </h2>
            <p className="mt-2 text-muted-foreground">
              O&apos;zbekiston qonunchiligi va ilmiy halollik asosida.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            {[
              {
                icon: Database,
                emoji: "🇺🇿",
                title: "Data localization",
                text: "ZRU-547 va VM-570 — ma'lumot O'zbekiston hududida saqlanadi.",
              },
              {
                icon: Lock,
                emoji: "🛡️",
                title: "Consent majburiy",
                text: "Roziliksiz hech narsa — sog'liq ma'lumotiga kirish faqat rozilik bilan.",
              },
              {
                icon: ShieldCheck,
                emoji: "🔬",
                title: "Tashxis emas",
                text: "AI da'vo qo'ymaydi — faqat bilim bazasidan oladi va guardrail filtrlaydi.",
              },
            ].map((card) => (
              <motion.div key={card.title} variants={fadeUp}>
                <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl" aria-hidden="true">
                        {card.emoji}
                      </span>
                      <card.icon
                        className="size-5 text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <CardTitle className="text-lg">{card.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{card.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ───────────────────────── 8. FAQ ───────────────────────── */}
      <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="mb-8 text-center"
        >
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Tez-tez so&apos;raladigan savollar
          </h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
        >
          <Accordion type="single" collapsible className="w-full">
            {FAQ_ITEMS.map((item, idx) => (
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
        </motion.div>
      </section>

      {/* ───────────────────────── 9. LEAD FORM ───────────────────────── */}
      <section
        id="lead-form"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Savollaringiz bormi?
            </h2>
            <p className="mt-2 text-muted-foreground">
              Ma&apos;lumot oling, demo so&apos;rang yoki hamkorlik
              bo&apos;yicha murojaat qiling — tez orada bog&apos;lanamiz.
            </p>
            <div className="mt-6 flex flex-col gap-3 text-sm text-muted-foreground">
              <a
                href="tel:+998936437702"
                className="inline-flex items-center gap-2 hover:text-primary"
              >
                <Phone className="size-4" aria-hidden="true" /> +998 93 643 77 02
              </a>
              <a
                href="https://t.me/Milliy_genom"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-primary"
              >
                <Send className="size-4" aria-hidden="true" /> @Milliy_genom
              </a>
            </div>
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
                  Ma&apos;lumotlaringiz UZ da saqlanadi.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LeadForm defaultType="USER" compact />
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* ───────────────────────── 10. BOTTOM CTA ───────────────────────── */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
        >
          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-primary via-teal-700 to-emerald-800 text-primary-foreground shadow-xl">
            <div className="absolute inset-0 bg-grid-teal opacity-30" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-white/10 blur-3xl"
              aria-hidden="true"
            />
            <CardContent className="relative flex flex-col items-center gap-6 p-8 text-center md:p-12">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Tahlilingizni bugun tushuning
              </h2>
              <p className="max-w-2xl text-primary-foreground/90">
                Bepul boshlang — 1 ta natija sharhi bepul. Premium cheksiz
                imkoniyatlar oyiga {formatUzs(PRICING.premiumMonthly)}.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={goAuthOrResult}
                  className="gap-2"
                >
                  Bepul boshlash
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  onClick={() => setView("pricing")}
                >
                  Narxlarni ko&apos;rish
                </Button>
              </div>
              <p className="text-xs text-primary-foreground/70">
                Bu tashxis emas — profilaktika vositasi. Rozilik majburiy.
                Versiya: {CONSENT_VERSION}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </section>
    </div>
  );
}

// ─── Hero preview card — sample result visual ───
function HeroPreviewCard() {
  const sampleMarkers = [
    { code: "HGB", name: "Gemoglobin", value: 142, unit: "g/L", flag: "GREEN" as const, range: "120–160" },
    { code: "GLU", name: "Glyukoza", value: 6.4, unit: "mmol/L", flag: "YELLOW" as const, range: "3.9–5.5" },
    { code: "TSH", name: "TSH", value: 4.8, unit: "mIU/L", flag: "RED" as const, range: "0.4–4.0" },
    { code: "VITD", name: "D vitamini", value: 28, unit: "ng/mL", flag: "YELLOW" as const, range: "30–100" },
  ];

  return (
    <Card className="overflow-hidden shadow-xl">
      <CardHeader className="bg-primary/5 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">Tahlil natijasi</CardTitle>
            <CardDescription className="text-xs">
              AI tomonidan sharhlangan · 14.06.2026
            </CardDescription>
          </div>
          <Badge className="gap-1 bg-primary/10 text-primary">
            <Sparkles className="size-3" aria-hidden="true" />
            AI sharh
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 p-4">
        {sampleMarkers.map((m) => {
          const info = FLAG_INFO[m.flag];
          return (
            <div
              key={m.code}
              className="flex items-center justify-between rounded-lg border bg-card px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span aria-hidden="true">{info.emoji}</span>
                <div>
                  <p className="text-sm font-medium leading-tight">{m.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {m.range} {m.unit}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{m.value} {m.unit}</p>
                <span className={`text-[11px] ${info.badgeClass.includes("emerald") ? "text-emerald-600" : info.badgeClass.includes("amber") ? "text-amber-600" : info.badgeClass.includes("rose") ? "text-rose-600" : "text-slate-500"}`}>
                  {info.label}
                </span>
              </div>
            </div>
          );
        })}
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/30">
          <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
            💡 Keyingi qadam
          </p>
          <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
            TSH biroz yuqori — endokrinolog bilan maslahatlashing. Qo&apos;shimcha
            T3, T4 tavsiya etiladi.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
