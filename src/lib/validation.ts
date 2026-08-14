// Zod validation schemas — every input passes through Zod (security requirement)
import { z } from "zod";

// Uzbek phone: +998901234567
export const phoneSchema = z
  .string()
  .regex(/^\+998\d{9}$/, "Telefon +998XXXXXXXXX formatida bo'lishi kerak");

export const otpSchema = z
  .string()
  .regex(/^\d{6}$/, "Kod 6 ta raqamdan iborat bo'lishi kerak");

export const sendOtpSchema = z.object({
  phone: phoneSchema,
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  code: otpSchema,
  name: z.string().min(2).max(80).optional(),
});

export const consentSchema = z.object({
  accepted: z.literal(true),
  version: z.string().min(1),
});

// Manual marker entry
export const markerInputSchema = z.object({
  code: z.string().min(1).max(20),
  nameUz: z.string().min(1).max(120),
  value: z.number().finite(),
  unit: z.string().min(1).max(20),
  refLow: z.number().finite().nullable().optional(),
  refHigh: z.number().finite().nullable().optional(),
});

export const manualResultSchema = z.object({
  takenAt: z.string().datetime().optional().or(z.literal("")),
  markers: z.array(markerInputSchema).min(1, "Kamida bitta ko'rsatkich kerak"),
});

// AI ask
export const aiAskSchema = z.object({
  threadId: z.string().optional(),
  resultId: z.string().optional(),
  question: z.string().min(2).max(1000),
});

// Doctor audit verdict
export const auditVerdictSchema = z.object({
  auditLogId: z.string(),
  verdict: z.enum(["OK", "NEEDS_FIX"]),
  note: z.string().max(1000).optional(),
});

// KB entry
export const kbEntrySchema = z.object({
  key: z.string().min(1).max(20),
  nameUz: z.string().min(1).max(120),
  nameRu: z.string().min(1).max(120),
  category: z.enum(["A", "B", "C", "D"]),
  refLow: z.number().finite().nullable().optional(),
  refHigh: z.number().finite().nullable().optional(),
  unit: z.string().min(1).max(20),
  explainUz: z.string().min(5).max(2000),
  explainRu: z.string().min(5).max(2000),
  lowMeansUz: z.string().max(1000).optional(),
  highMeansUz: z.string().max(1000).optional(),
  nextStepUz: z.string().max(500).optional(),
});

// Lead
export const leadSchema = z.object({
  name: z.string().min(2).max(120),
  phone: phoneSchema,
  type: z.enum(["lab", "corp", "user"]),
  message: z.string().max(2000).optional(),
});

// Subscribe
export const subscribeSchema = z.object({
  provider: z.enum(["PAYME", "CLICK", "UZUM", "INVOICE"]),
  period: z.enum(["monthly", "yearly"]),
});

// Lab result upload (white-label)
export const labResultSchema = z.object({
  patientName: z.string().min(2).max(120),
  patientPhone: phoneSchema,
  takenAt: z.string().datetime().optional().or(z.literal("")),
  markers: z.array(markerInputSchema).min(1),
});

// Disease KB entry (kasallik/holat yozuvi)
export const diseaseEntrySchema = z.object({
  key: z.string().min(2).max(40),
  nameUz: z.string().min(2).max(160),
  nameRu: z.string().min(2).max(160),
  category: z.enum(["A", "B", "C", "D"]),
  severity: z.enum(["LOW", "MEDIUM", "HIGH"]),
  relatedMarkers: z.array(z.string().min(1).max(20)).min(1).max(12),
  symptomsUz: z.string().min(5).max(2000),
  riskFactorsUz: z.string().min(5).max(2000),
  nextStepUz: z.string().min(5).max(1000),
  localContextUz: z.string().min(5).max(2000),
  preventionUz: z.string().min(5).max(2000),
  explainUz: z.string().max(2000).optional(),
  explainRu: z.string().max(2000).optional(),
});
