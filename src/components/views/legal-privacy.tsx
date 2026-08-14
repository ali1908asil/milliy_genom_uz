"use client";
// Legal — privacy policy article (Uzbek, professional)
import { useApp } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Lock, ArrowLeft, Database, Eye, Trash2, Mail } from "lucide-react";

const SECTIONS: { icon: typeof Lock; title: string; body: string[] }[] = [
  {
    icon: Database,
    title: "1. Umumiy qoidalar",
    body: [
      "Ushbu Maxfiylik siyosati \"Milliy Genom / Sog'liq Navigatori\" platformasi (bundan buyon — Platforma) tomonidan sizning shaxsiy va sog'liq ma'lumotlaringizni qayta ishlash shartlarini tartibga soladi.",
      "Platforma O'zbekiston Respublikasi qonunchiligiga muvofiq ishlaydi: \"Shaxsiy ma'lumotlar to'g'risida\"gi Qonun (ZRU-547, 2019-yil 2-iyul) va Vazirlar Mahkamasining 570-son qarori (2020-yil).",
      "Platforma tibbiy tashxis qo'ymaydi — profilaktika va navigatsiya vositasidir. Sog'liq ma'lumotlari faqat sizning roziligingiz bilan qayta ishlanadi.",
    ],
  },
  {
    icon: Eye,
    title: "2. Qaysi ma'lumotlar yig'iladi",
    body: [
      "Identifikatsion: ism, telefon raqam (autentifikatsiya uchun).",
      "Sog'liq: tahlil natijalari (qon, biokimyo, gormon ko'rsatkichlari), ularning AI tomonidan sharhlari va tarixi.",
      "Texnik: kirish vaqti, IP manzil, qurilma turi (xavfsizlik va audit uchun).",
      "Ixtiyoriy: oilaviy profil a'zolari ma'lumotlari (faqat Premium rejada, alohida rozilik bilan).",
    ],
  },
  {
    icon: Lock,
    title: "3. Ma'lumot saqlash joyi (data localization)",
    body: [
      "Barcha sog'liq ma'lumotlari O'zbekiston hududida joylashgan serverlarda saqlanadi (ZRU-547 17-modda, VM-570).",
      "Ma'lumot xorijiy serverlarga uzatilmaydi va uchinchi shaxslarga sotilmaydi.",
      "Shifoxona, laboratoriya yoki sug'urta kompaniyalariga ma'lumot uzatish faqat sizning yozma roziligingiz bilan amalga oshiriladi.",
    ],
  },
  {
    icon: Eye,
    title: "4. Ma'lumotdan qanday foydalanamiz",
    body: [
      "Tahlil natijalarini sodda o'zbek tilida sharhlash (AI bilim bazasi asosida).",
      "Qaysi shifokorga murojaat qilish kerak — yo'naltirish berish.",
      "Tarix va trendlarni ko'rsatish (Premium rejada).",
      "Servisni yaxshilash va statistik (anonim) tahlil uchun.",
      "Hech qachon: reklama, uchinchi shaxslarga sotuv, tibbiy tashxis yoki dori tavsiyasi.",
    ],
  },
  {
    icon: Lock,
    title: "5. Ma'lumot saqlash muddati",
    body: [
      "Aktiv akkaunt: so'nggi kirishdan keyin 3 yil.",
      "O'chirilgan akkaunt: 30 kun ichida butunlay o'chiriladi.",
      "Audit loglari (qonuniy talab bo'yicha): 5 yil (faqat harakat yozuvi, tibbiy mazmunsiz).",
      "Rozilik matni versiyasi: bekor qilingandan keyin yana 1 yil saqlanadi.",
    ],
  },
  {
    icon: Trash2,
    title: "6. Sizning huquqlaringiz",
    body: [
      "Ma'lumotingizni ko'rish va eksport qilish (JSON formatida).",
      "Ma'lumotingizni tuzatish yoki to'ldirishni talab qilish.",
      "Ma'lumotingizni o'chirish (o'chirib bo'lmaydigan audit loglari bundan mustasno).",
      "Roziligingizni istalgan vaqtda bekor qilish — Sozlamalar bo'limida.",
      "Shikoyat bilan O'zbekiston Prezidenti devoni huzuridagi Axborot tizimlari xavfsizligi markaziga murojaat qilish huquqi.",
    ],
  },
  {
    icon: Mail,
    title: "7. Bog'lanish",
    body: [
      "Maxfiylik bo'yicha savol yoki shikoyatlar bo'yicha:",
      "Email: milliygenom@gmail.com",
      "Telefon: +998 93 643 77 02",
      "Telegram: @Milliy_genom",
      "Manzil: Toshkent shahri, O'zbekiston (yuridik manzil shartnomada ko'rsatiladi).",
    ],
  },
];

export default function LegalPrivacyView() {
  const setView = useApp((s) => s.setView);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setView("landing")}
        className="mb-4 gap-1"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Bosh sahifa
      </Button>

      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Lock className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  Maxfiylik siyosati
                </h1>
                <p className="text-sm text-muted-foreground">
                  Shaxsiy ma&apos;lumotlarni qayda ishlash
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="gap-1">
              <Database className="size-3" aria-hidden="true" />
              ZRU-547 · VM-570
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-8 pt-6">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Ushbu hujjat oxirgi marta{" "}
            <span className="font-medium text-foreground">2026-yil
            yangilangan</span>
            . Davom etish orqali siz ushbu siyosatga rozilik bildirasiz.
          </p>

          {SECTIONS.map((s) => (
            <section key={s.title} className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="size-4" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-semibold text-foreground">
                  {s.title}
                </h2>
              </div>
              <div className="space-y-2 pl-10 text-sm leading-relaxed text-foreground/80">
                {s.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-foreground/80">
            <p className="font-medium text-foreground">Eslatma</p>
            <p className="mt-1">
              Bu Platforma tibbiy tashxis qo&apos;ymaydi. AI javoblari bilim
              bazasidan olinadi va faqat profilaktika maqsadida beriladi.
              Har qanday sog&apos;liq qarori uchun shifokoringizga murojaat
              qiling.
            </p>
          </div>
        </CardContent>
      </Card>
    </article>
  );
}
