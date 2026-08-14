"use client";
// Legal — public offer (oferta) article
import { useApp } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatUzs, PRICING } from "@/lib/config";
import { FileText, ArrowLeft, AlertTriangle, Wallet } from "lucide-react";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Xizmat tavsifi",
    body: [
      "\"Milliy Genom / Sog'liq Navigatori\" — bu O'zbekiston Respublikasi fuqarolari uchun tahlil natijalarini sodda o'zbek tilida tushuntiruvchi onlayn platforma.",
      "Xizmat tibbiy tashxis qo'yuvchi vosita EMAS. U profilaktika va navigatsiya maqsadida beriladi — qaysi shifokorga murojaat qilish kerakligini ko'rsatadi.",
      "AI javoblari ixtisoslashgan bilim bazasidan olinadi (retrieval-based) va guardrail filtrlaydi. AI o'zidan javob to'qimaydi.",
    ],
  },
  {
    title: "2. \"Tashxis emas\" — asosiy shart",
    body: [
      "Platforma hech qachon tibbiy tashxis, dori tavsiyasi yoki davolash rejemi taklif qilmaydi.",
      "Barcha AI sharhlari \"profilaktika vositasi\" sifatida beriladi va shifokor bilan muhokama qilish uchun mo'ljallangan.",
      "Toifa D ko'rsatkichlar (IQ, xarakter, umr ko'rish va h.k.) hech qachon aniqlanmaydi va va'da qilinmaydi.",
      "Foydalanuvchi o'z sog'lig'i bo'yicha qarorlarni faqat malakali shifokor bilan maslahatlashgan holda qabul qilishi shart.",
    ],
  },
  {
    title: "3. Freemium va Premium shartlari",
    body: [
      `Bepul reja: 1 ta natijaning to'liq sharhi, asosiy tushuntirish. Karta talab qilinmaydi.`,
      `Premium reja (oylik): ${formatUzs(PRICING.premiumMonthly)} / oy — cheksiz tarix, trend, AI savol, oilaviy profil.`,
      `Premium reja (yillik): ${formatUzs(PRICING.premiumYearly)} / yil — 2 oy tejaladi.`,
      "Barcha narxlar O'zbekiston so'mida (UZS) ko'rsatiladi. Qo'shimcha soliqlar kirgan.",
      "Premiumga o'tish ixtiyoriy — Bepul rejada asosiy funksiyalar mavjud.",
    ],
  },
  {
    title: "4. To'lov usullari",
    body: [
      "To'lovlar faqat O'zbekiston respublikasi to'lov tizimlari orqali amalga oshiriladi:",
      "• Payme (Click bilan birga)",
      "• Click (uzcard/humo)",
      "• Uzum Nasiya (bo'lib to'lash — ixtiyoriy)",
      "Hech qanday xorijiy to'lov tizimlari (Visa, Mastercard, Stripe, PayPal) ishlatilmaydi.",
      "To'lov tasdiqlangach, Premium darhol faollashadi.",
    ],
  },
  {
    title: "5. Bepul sinov muddati",
    body: [
      "Beta dasturi doirasida — birinchi 3 oy Premium bepul (cheqlovchilar uchun).",
      "Bepul sinov muddati oxirida avtomatik to'lov amalga oshirilmaydi — foydalanuvchi aniq tasdiqlashi kerak.",
      "Bepul sinov faqat yangi foydalanuvchilar uchun bir marta beriladi.",
    ],
  },
  {
    title: "6. Pul qaytarish siyosati",
    body: [
      "Yillik Premium: agar birinchi 14 kun ichida bekor qilsangiz, to'liq qaytariladi.",
      "Oylik Premium: joriy oy uchun to'lov qaytarilmaydi, ammo keyingi oydan bekor qilinadi.",
      "Texnik nosozlik tufayli xizmat ishlamagan bo'lsa — nisbatan qaytarish amalga oshiriladi (milliygenom@gmail.com ga yozing).",
      "Pul qaytarish 5 ish kuni ichida amalga oshiriladi.",
    ],
  },
  {
    title: "7. Mas'uliyat cheklovlari",
    body: [
      "Platforma \"holaticha\" (as-is) taqdim etiladi. AI javoblari bilim bazasidan olingan va 100% aniqlik kafolati berilmaydi.",
      "Platforma foydalanuvchi tomonidan qabul qilingan sog'liq qarorlari uchun mas'ul emas.",
      "Platforma to'g'ridan-to'g'ri, bilvosita yoki oqibatdagi zararlar uchun mas'ul emas — jumladan, tahlil natijasidagi xatoliklar yoki AI javobidagi chalkashliklar.",
      "Foydalanuvchi har bir AI javobini shifokor bilan tekshirishga majbur.",
    ],
  },
  {
    title: "8. Rozilik va ma'lumot",
    body: [
      "Sog'liq ma'lumotini qayda ishlash uchun alohida rozilik talab qilinadi (ZRU-547).",
      "Rozilik istalgan vaqtda Sozlamalar bo'limida bekor qilinishi mumkin.",
      "Batafsil: Maxfiylik siyosatiga qarang.",
    ],
  },
  {
    title: "9. Ofertani qabul qilish",
    body: [
      "Platformaga ro'yxatdan o'tish orqali yoki xizmatdan foydalanish orqali siz ushbu Ommaviy oferta shartlariga rozilik bildirasiz.",
      "Oferta O'zbekiston Respublikasi qonunchiligi doirasida amal qiladi.",
      "Ofertani bekor qilish: akkaunt o'chirilishi bilan.",
    ],
  },
];

export default function LegalOfertaView() {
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
                <FileText className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  Ommaviy oferta
                </h1>
                <p className="text-sm text-muted-foreground">
                  Xizmatdan foydalanish shartlari
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="gap-1">
              <Wallet className="size-3" aria-hidden="true" />
              Faqat UZS
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-8 pt-6">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Ushbu hujjat{" "}
            <span className="font-medium text-foreground">
              2026-yilda tasdiqlangan
            </span>{" "}
            Ommaviy oferta bo&apos;lib, platformadan foydalanish orqali siz
            ushbu shartlarga rozilik bildirasiz.
          </p>

          {/* Critical disclaimer box */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle
              className="mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Muhim ogohlantirish</p>
              <p className="mt-1">
                Bu platforma tibbiy tashxis qo&apos;ymaydi. Barcha AI javoblari
                faqat profilaktika va navigatsiya uchun. Sog&apos;liq
                qarorlari uchun shifokoringizga murojaat qiling.
              </p>
            </div>
          </div>

          {SECTIONS.map((s) => (
            <section key={s.title} className="space-y-3">
              <h2 className="text-lg font-semibold text-foreground">
                {s.title}
              </h2>
              <div className="space-y-2 text-sm leading-relaxed text-foreground/80">
                {s.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-foreground/80">
            <p className="font-medium text-foreground">Aloqa</p>
            <p className="mt-1">
              Oferta bo&apos;yicha savollar:{" "}
              <a
                href="mailto:milliygenom@gmail.com"
                className="text-primary hover:underline"
              >
                milliygenom@gmail.com
              </a>
            </p>
            <p>
              Texnik yordam:{" "}
              <a
                href="mailto:milliygenom@gmail.com"
                className="text-primary hover:underline"
              >
                milliygenom@gmail.com
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </article>
  );
}
