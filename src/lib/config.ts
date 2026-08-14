// Central configuration & constants
// QAROR: all external services run in MOCK mode when env keys are absent (app never crashes)

export const CONSENT_VERSION = process.env.CONSENT_VERSION || "v1.0";

export const CONSENT_TEXT_UZ = `Men "Milliy Genom / Sog'liq Navigatori" platformasida o'z sog'liq ma'lumotlarimni (tahlil natijalari: qon, biokimyo, gormon) qayta ishlanishiga, saqlanishiga va AI tomonidan sodda o'zbek tilida sharhlanishiga oshkor rozilik bildiraman.

Men tushunamanki:
• Bu platforma TASHXIS QO'YUVCHI tibbiy vosita emas — profilaktika va navigatsiya vositasidir.
• AI javoblari bilim bazasidan olinadi va hech qachon tashxis yoki dori tavsiyasi bermaydi.
• Ma'lumotlarim O'zbekiston hududida saqlanadi (ZRU-547, VM-570).
• Men roziligimni istalgan vaqtda bekor qila olaman.
• Rozilik matni versiyasi: ${CONSENT_VERSION}`;

// MOCK mode detection — each service is independent
export const isMockSms = !process.env.ESKIZ_EMAIL || !process.env.ESKIZ_PASSWORD;
export const isMockLlm = !process.env.LLM_API_KEY;
export const isMockStorage = !process.env.STORAGE_ENDPOINT;
export const isMockOcr = !process.env.OCR_API_KEY;
export const isMockPayme = !process.env.PAYME_MERCHANT_ID || !process.env.PAYME_KEY;
export const isMockClick = !process.env.CLICK_SECRET_KEY;
export const isMockTelegram = !process.env.TELEGRAM_BOT_TOKEN;

export function getMockFlags() {
  return {
    sms: isMockSms,
    llm: isMockLlm,
    storage: isMockStorage,
    ocr: isMockOcr,
    payme: isMockPayme,
    click: isMockClick,
    telegram: isMockTelegram,
  };
}

// Freemium limits
export const FREE_RESULT_LIMIT = 1; // free users: 1 result interpretation
export const PREMIUM_AI_QUESTION_LIMIT = Infinity;

// Pricing (UZS) — shown as "demo narx so'rash" per spec (no fixed $ in landing)
// QAROR: keep explicit prices for subscription page (B2C), B2B = "demo so'rash"
export const PRICING = {
  premiumMonthly: 49000, // 49 000 so'm / oy
  premiumYearly: 490000, // 490 000 so'm / yil (2 oy tejaladi)
};

// Format helpers
export function formatUzs(amount: number): string {
  // "49 000 so'm" — space as thousand separator
  return amount.toLocaleString("ru-RU").replace(/,/g, " ") + " so'm";
}

export function formatDate(iso: string | Date | null): string {
  if (!iso) return "—";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

export function formatDateTime(iso: string | Date | null): string {
  if (!iso) return "—";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}.${mm}.${yyyy} ${hh}:${mi}`;
}

// File upload limits
export const FILE_MAX_BYTES = 25 * 1024 * 1024; // 25MB
export const FILE_ALLOWED_MIME = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Magic byte signatures for validation
export const FILE_MAGIC_BYTES: Record<string, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46], // %PDF
  jpg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47],
  webp: [0x52, 0x49, 0x46, 0x46], // RIFF
};

// OTP config
export const OTP_TTL_MINUTES = 5;
export const OTP_RATE_LIMIT_PER_HOUR = 3;
export const OTP_MAX_ATTEMPTS = 5;

// Demo seed accounts (phone numbers) — quick-login in dev
export const DEMO_ACCOUNTS = {
  admin: "+998901234567",
  doctor: "+998902345678",
  lab: "+998903456789",
  user1: "+998904567890",
  user2: "+998905678901",
  corp: "+998906789012",
};
