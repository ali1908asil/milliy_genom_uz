"use client";
// Reusable amber-tinted banner — "Bu tashxis emas"
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

export function DisclaimerBanner({
  className,
  message = "Bu tashxis emas. Natijalarni shifokoringiz bilan muhokama qiling.",
}: {
  className?: string;
  message?: string;
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900",
        "dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200",
        className
      )}
    >
      <AlertTriangle
        className="mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <p className="leading-relaxed">{message}</p>
    </div>
  );
}
