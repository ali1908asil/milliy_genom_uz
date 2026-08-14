"use client";
// Sticky bottom footer — 3 columns + trust badges + bottom row
import { useApp } from "@/lib/store";
import type { ViewKey } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Phone, Mail, Send } from "lucide-react";

const COLS: {
  title: string;
  links: { label: string; view: ViewKey }[];
}[] = [
  {
    title: "Platforma",
    links: [
      { label: "Qanday ishlaydi", view: "how-it-works" },
      { label: "Narxlar", view: "pricing" },
      { label: "Laboratoriyalar", view: "labs-b2b" },
      { label: "Korxonalar", view: "corps-b2b" },
      { label: "Biz", view: "about" },
    ],
  },
  {
    title: "Huquqiy",
    links: [
      { label: "Ommaviy oferta", view: "legal-oferta" },
      { label: "Maxfiylik siyosati", view: "legal-privacy" },
      { label: "Rozilik matni", view: "legal-consent" },
    ],
  },
];

export function SiteFooter() {
  const setView = useApp((s) => s.setView);

  return (
    <footer
      className={cn(
        "mt-auto w-full border-t bg-secondary/40"
      )}
      aria-label="Sayt futeri"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
          {/* Brand + contact */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl" aria-hidden="true">
                🧬
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-base font-semibold text-primary">
                  Milliy Genom
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Sog&apos;liq Navigatori
                </span>
              </div>
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Tahlil natijalarini sodda o&apos;zbek tilida tushuntiruvchi
              profilaktika va navigatsiya platformasi. Bu tashxis emas.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a
                  href="tel:+998936437702"
                  className="inline-flex items-center gap-2 text-foreground/80 hover:text-primary"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  +998 93 643 77 02
                </a>
              </li>
              <li>
                <a
                  href="mailto:milliygenom@gmail.com"
                  className="inline-flex items-center gap-2 text-foreground/80 hover:text-primary"
                >
                  <Mail className="size-4" aria-hidden="true" />
                  milliygenom@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/Milliy_genom"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-foreground/80 hover:text-primary"
                >
                  <Send className="size-4" aria-hidden="true" />
                  @Milliy_genom
                </a>
              </li>
            </ul>
          </div>

          {/* Link columns */}
          {COLS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-sm font-semibold text-foreground">
                {col.title}
              </h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.view}>
                    <button
                      type="button"
                      onClick={() => setView(link.view)}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Trust badges */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-xs font-medium text-foreground/80">
            <span aria-hidden="true">🇺🇿</span> Data localization
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-xs font-medium text-foreground/80">
            <span aria-hidden="true">🛡️</span> Consent majburiy
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-xs font-medium text-foreground/80">
            <span aria-hidden="true">🔬</span> Ilmiy halollik
          </span>
        </div>

        {/* Bottom row */}
        <div className="mt-6 border-t pt-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            &copy; 2026 Milliy Genom. Ma&apos;lumotlar O&apos;zbekiston
            hududida saqlanadi (ZRU-547). Bu tashxis emas — profilaktika
            vositasi.
          </p>
        </div>
      </div>
    </footer>
  );
}
