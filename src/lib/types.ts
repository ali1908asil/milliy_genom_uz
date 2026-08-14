// Shared types — enum-like unions (SQLite stores as String)
// All validation via Zod in /src/lib/validation.ts

export type Role = "USER" | "DOCTOR" | "LAB" | "CORP" | "ADMIN";
export type Plan = "FREE" | "PREMIUM";
export type ResultSource = "UPLOAD_PDF" | "UPLOAD_IMAGE" | "MANUAL" | "LAB_API";
export type ResultStatus = "PENDING" | "PARSED" | "INTERPRETED" | "REVIEWED";
export type Category = "A" | "B" | "C" | "D";
export type Flag = "GREEN" | "YELLOW" | "RED" | "GREY";
export type PayProvider = "PAYME" | "CLICK" | "UZUM" | "INVOICE";
export type PayStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type AuditVerdict = "PENDING" | "OK" | "NEEDS_FIX";
export type NotifChannel = "TELEGRAM" | "SMS" | "INAPP";
export type Locale = "uz" | "ru";

// Role hierarchy for RBAC checks
export const ROLE_LABEL: Record<Role, string> = {
  USER: "Foydalanuvchi",
  DOCTOR: "Shifokor-auditor",
  LAB: "Laboratoriya",
  CORP: "Korxona",
  ADMIN: "Administrator",
};

export const CATEGORY_INFO: Record<
  Category,
  { label: string; labelRu: string; flag: Flag; color: string; description: string }
> = {
  A: {
    label: "Aniq",
    labelRu: "Точный",
    flag: "GREEN",
    color: "green",
    description: "Ishonchlilik 99%+ — aniq laboratoriya ko'rsatkich",
  },
  B: {
    label: "Xavf darajasi",
    labelRu: "Уровень риска",
    flag: "YELLOW",
    color: "yellow",
    description: "Statistik ehtimol — shifokor auditi talab qiladi",
  },
  C: {
    label: "Qo'shimcha tekshiruv",
    labelRu: "Доп. проверка",
    flag: "GREY",
    color: "grey",
    description: "Qisman ma'lumot — qo'shimcha tekshiruv kerak",
  },
  D: {
    label: "Aniqlanmaydi",
    labelRu: "Не определяется",
    flag: "GREY",
    color: "grey",
    description: "Hech qachon va'da qilinmaydi (IQ, xarakter, umr)",
  },
};

export const FLAG_INFO: Record<
  Flag,
  { label: string; emoji: string; badgeClass: string; dotClass: string }
> = {
  GREEN: {
    label: "Norma",
    emoji: "🟢",
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900",
    dotClass: "bg-emerald-500",
  },
  YELLOW: {
    label: "E'tibor",
    emoji: "🟡",
    badgeClass: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900",
    dotClass: "bg-amber-500",
  },
  RED: {
    label: "Muhim",
    emoji: "🔴",
    badgeClass: "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900",
    dotClass: "bg-rose-500",
  },
  GREY: {
    label: "Qo'shimcha",
    emoji: "⚪",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-700",
    dotClass: "bg-slate-400",
  },
};

// Session user (stored in cookie)
export interface SessionUser {
  id: string;
  role: Role;
  name: string;
  phone: string;
  locale: Locale;
  plan: Plan;
  planUntil: string | null;
  labId: string | null;
  corpId: string | null;
  hasConsent: boolean;
}

// Public-safe marker (no internal ids leaked)
export interface MarkerView {
  id: string;
  code: string;
  nameUz: string;
  value: number;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  category: Category;
  flag: Flag;
  refRangeLabel: string;
}

export interface InterpretationView {
  summaryUz: string;
  nextStepUz: string;
  aiModel: string;
  guardrailPassed: boolean;
  needsDoctorReview: boolean;
  createdAt: string;
}

export interface HealthResultView {
  id: string;
  source: ResultSource;
  status: ResultStatus;
  takenAt: string | null;
  createdAt: string;
  markers: MarkerView[];
  interpretation: InterpretationView | null;
}
