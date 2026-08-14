// POST /api/auth/otp/send — public, send 6-digit OTP via SMS (MOCK mode shows code in response)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { sendOtpSchema } from "@/lib/validation";
import {
  OTP_TTL_MINUTES,
  OTP_RATE_LIMIT_PER_HOUR,
  OTP_MAX_ATTEMPTS,
  isMockSms,
  DEMO_ACCOUNTS,
} from "@/lib/config";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const { phone } = parsed.data;

    // Rate limit: max OTP_RATE_LIMIT_PER_HOUR per phone in the last hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentCount = await db.otpCode.count({
      where: { phone, createdAt: { gte: oneHourAgo } },
    });
    if (recentCount >= OTP_RATE_LIMIT_PER_HOUR) {
      return Response.json(
        { error: "So'rovlar soni chegaradan oshdi. Bir soatdan keyin urinib ko'ring." },
        { status: 429 }
      );
    }

    // Generate 6-digit code
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

    await db.otpCode.create({
      data: { phone, code, expiresAt },
    });

    // Always MOCK in this environment — return the code so the frontend can display it
    const isDemo = Object.values(DEMO_ACCOUNTS).includes(phone);
    return Response.json({
      ok: true,
      mockCode: code,
      mock: true,
      isDemoAccount: isDemo,
      message: isDemo
        ? "Demo akkaunt — kod: " + code
        : "MOCK SMS — kod konsolda ko'rsatildi",
    });
  } catch (err) {
    console.error("[otp/send] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
