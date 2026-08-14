// GUARDRAIL — platformaning yuragi
// "Tashxis emas" filtri: har AI/sharh javobi shu filtdan o'tadi.
// Taqiqlangan so'z/da'vo topilsa → bloklanadi va standart "shifokorga murojaat qiling" matni bilan almashtiriladi.

import type { Category } from "./types";

// Forbidden patterns (case-insensitive, word-boundary aware)
// QAROR: "tashxis emas" (negation) is the REQUIRED safe phrase — NOT blocked.
// We block diagnostic CLAIMS: "tashxislash" (to diagnose), "tashxis qo'y" (put diagnosis),
// "tashxisingiz" (your diagnosis) — but allow "tashxis emas" (not a diagnosis).
const FORBIDDEN_PATTERNS: RegExp[] = [
  // "tashxis" as a CLAIM — negative lookahead allows all negation forms:
  // "tashxis emas" / "tashxis emasligi" / "tashxis qo'ymaydi" / "tashxis qo'ymaymiz" / "tashxis emaslik" / "tashxis qo'ymaslik"
  /\btashxis\b(?!\s+(emas|emaslig|emaslik|qo'ymay|qo'ymas|qo'ymaymiz|qo'ymaydi|qo'ymaslik))/i,
  /\btashxisl(ash|adi|anmoq|am)\b/i,
  // "tashxis qo'y" only when affirmative (not "qo'ymay"/"qo'ymas")
  /\btashxis qo'y(?!may|mas)/i,
  /\btashxisingiz\b/i,
  /\bдиагноз\b/i,
  /\bдиагности(ровать|ка)\b/i,
  // "siz kasalsiz" va shakllari (diagnostic claim about the person)
  /\bkasalsiz\b/i,
  /\bsiz kasal\b/i,
  /\bkasallik\b/i,
  /\bвы больны\b/i,
  /\bболезнь\b/i,
  // dori tavsiyasi kalit so'zlari
  /\bdori (tavsiya|ichish|qabul)/i,
  /\bdavolash\b/i,
  /\bmuolaja (qiling|kerak)\b/i,
  /\bлечить\b/i,
  /\bпринимайте\b/i,
  // aniq dorilar (kengaytiriladi)
  /\bparacetamol\b/i,
  /\baspirin\b/i,
  /\bibuprofen\b/i,
  /\bamoxicillin\b/i,
  /\bazitromitsin\b/i,
  /\bдексаметазон\b/i,
  // "sizda ... bor" — da'vo
  /\bsizda .+ (bor|kasalligi)\b/i,
  // "100%", "albatta", "aniq kasal" — haddan tashqari da'vo
  /\b100% /i,
  /\balbatta kasal\b/i,
];

// Mandatory disclaimer appended to every interpretation
export const DISCLAIMER_UZ =
  "Bu tashxis emas. Natijalarni shifokoringiz bilan muhokama qiling.";

export const DEFAULT_REDIRECT_UZ =
  "Tavsiya: tegishli mutaxassis shifokorga murojaat qiling.";

export interface GuardrailResult {
  passed: boolean;
  filteredContent: string;
  blockedReason: string | null;
  needsDoctorReview: boolean; // true if B-category detected
}

/**
 * Apply guardrail filter to AI/interpretation text.
 * - Replaces forbidden content with safe redirect text.
 * - Returns passed=false if blocking occurred.
 */
export function applyGuardrail(
  content: string,
  options?: { categories?: Category[] }
): GuardrailResult {
  let filtered = content;
  let blocked = false;
  let reason: string | null = null;

  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(filtered)) {
      blocked = true;
      reason = reason
        ? `${reason}; taqiqlangan ifoda: ${pattern.source}`
        : `Taqiqlangan ifoda aniqlandi: ${pattern.source}`;
      // Remove the offending phrase
      filtered = filtered.replace(pattern, "[shifokorga yo'naltirish]");
    }
  }

  // B-category (xavf darajasi) → mandatory doctor review
  const categories = options?.categories ?? [];
  const needsDoctorReview = categories.includes("B");

  // Always append disclaimer if not already present
  if (!filtered.includes("Bu tashxis emas")) {
    filtered = `${filtered}\n\n${DISCLAIMER_UZ}`;
  }

  // If blocked, replace the whole response with safe redirect
  if (blocked) {
    return {
      passed: false,
      filteredContent: `${DEFAULT_REDIRECT_UZ}\n\n${DISCLAIMER_UZ}`,
      blockedReason: reason,
      needsDoctorReview,
    };
  }

  return {
    passed: true,
    filteredContent: filtered,
    blockedReason: null,
    needsDoctorReview,
  };
}

/**
 * Validate user-submitted text (e.g., AI chat question) for forbidden prompts.
 * Blocks attempts to extract diagnosis/drug recommendations.
 */
export function validateUserQuestion(question: string): {
  ok: boolean;
  reason?: string;
} {
  const q = question.toLowerCase();
  const blockedPrompts = [
    "tashxis qo'y",
    "meni davola",
    "dori yoz",
    "qanday dorini ichaman",
    "tashxisim nima",
    "меня лечи",
  ];
  for (const bp of blockedPrompts) {
    if (q.includes(bp)) {
      return {
        ok: false,
        reason:
          "Bu platforma tashxis qo'ymaydi va dori tavsiya qilmaydi. Iltimos, savolingizni qayta tuzing yoki shifokorga murojaat qiling.",
      };
    }
  }
  // Doza so'rovlari — qat'iy blok (mg/ml/tabletka ...)
  for (const p of DOSAGE_PATTERNS) {
    if (p.test(q)) {
      return {
        ok: false,
        reason:
          "Dori dozasi bo'yicha ma'lumot berilmaydi. Dozani faqat shifokor belgilaydi.",
      };
    }
  }
  return { ok: true };
}


// ============================================================
// Kengaytirilgan guardrail — severity darajalari va doza detektori
// ============================================================

export type GuardrailSeverity = "none" | "soft" | "hard";

// Doza ifodalari — dori dozasi ko'rsatilsa HARD blok
const DOSAGE_PATTERNS: RegExp[] = [
  /\b\d+([.,]\d+)?\s?(mg|mkg|mcg|ml|gramm?)\b/i,
  /\bkuniga\s+\d+\s*(marta|mahal)/i,
  /\b\d+\s*(tabletka|kapsula|ampula|tomchi)/i,
  /\b\d+\s*(\u0442\u0430\u0431\u043b\u0435\u0442\u043a\w*|\u043a\u0430\u043f\u0441\u0443\u043b\w*|\u043c\u0433|\u043c\u043b)/i,
];

// Ehtiyotkorlik talab qiluvchi ifodalar — SOFT belgi (javob o'tadi, disclaimer majburiy)
const SOFT_PATTERNS: RegExp[] = [
  /\bvitamin (ichish|qabul)\b/i,
  /\bqo'shimcha (ichish|qabul)\b/i,
  /\bparhez\b/i,
];

/**
 * Matnni tekshirib severity darajasini qaytaradi:
 * - "hard": taqiqlangan tashxis/dori da'vosi yoki doza ifodasi — javob bloklanadi
 * - "soft": ehtiyotkorlik ifodasi — javob o'tadi, lekin disclaimer majburiy
 * - "none": toza matn
 */
export function executeGuardrailCheck(text: string): {
  severity: GuardrailSeverity;
  reasons: string[];
} {
  const reasons: string[] = [];
  let severity: GuardrailSeverity = "none";

  for (const p of DOSAGE_PATTERNS) {
    if (p.test(text)) {
      severity = "hard";
      reasons.push(`doza ifodasi: ${p.source}`);
    }
  }
  for (const p of FORBIDDEN_PATTERNS) {
    if (p.test(text)) {
      severity = "hard";
      reasons.push(`taqiqlangan ifoda: ${p.source}`);
    }
  }
  if (severity === "none") {
    for (const p of SOFT_PATTERNS) {
      if (p.test(text)) {
        severity = "soft";
        reasons.push(`ehtiyot ifodasi: ${p.source}`);
      }
    }
  }
  return { severity, reasons };
}
