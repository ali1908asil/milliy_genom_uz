import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Milliy Genom — Sog'liq Navigatori | Tahlil natijalarini tushuning",
  description:
    "Tahlil natijalaringizni sodda o'zbek tilida tushuning. AI yordamida rangli sharh va to'g'ri shifokorga yo'naltirish. Bu tashxis emas — profilaktika vositasi.",
  keywords: [
    "tahlil natijasi",
    "sog'liq",
    "o'zbekiston",
    "AI tibbiy",
    "qon tahlili",
    "sog'liq navigatori",
    "Milliy Genom",
  ],
  authors: [{ name: "Milliy Genom" }],
  icons: { icon: "/logo.svg" },
  openGraph: {
    title: "Milliy Genom — Sog'liq Navigatori",
    description:
      "Tahlil natijalaringizni sodda o'zbek tilida tushuning. Profilaktika va navigatsiya vositasi.",
    siteName: "Milliy Genom",
    type: "website",
    locale: "uz_UZ",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// JSON-LD SoftwareApplication (NO AggregateRating per spec)
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Milliy Genom — Sog'liq Navigatori",
  applicationCategory: "HealthApplication",
  operatingSystem: "Web",
  inLanguage: ["uz", "ru"],
  description:
    "O'zbekiston uchun sog'liq ma'lumotlarini sharhlash platformasi. Tahlil natijalarini sodda o'zbek tilida tushuntiradi va to'g'ri shifokorga yo'naltiradi.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "UZS" },
  publisher: { "@type": "Organization", name: "Milliy Genom" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <Toaster />
        <SonnerToaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
