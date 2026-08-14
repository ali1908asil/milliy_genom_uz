// POST /api/auth/otp/verify — public, verify OTP and create session
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { verifyOtpSchema } from "@/lib/validation";
import { OTP_MAX_ATTEMPTS } from "@/lib/config";
import { buildSessionUser, setSession } from "@/lib/auth";
import type { Role } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const { phone, code, name } = parsed.data;

    // Find the latest non-consumed, non-expired OTP for this phone
    const now = new Date();
    const otp = await db.otpCode.findFirst({
      where: {
        phone,
        consumed: false,
        expiresAt: { gt: now },
        attempts: { lt: OTP_MAX_ATTEMPTS },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otp) {
      return Response.json(
        { error: "Kod muddati o'tgan yoki topilmadi. Qayta so'rang." },
        { status: 400 }
      );
    }

    if (otp.code !== code) {
      await db.otpCode.update({
        where: { id: otp.id },
        data: { attempts: { increment: 1 } },
      });
      return Response.json({ error: "Noto'g'ri kod" }, { status: 400 });
    }

    // Mark consumed
    await db.otpCode.update({
      where: { id: otp.id },
      data: { consumed: true },
    });

    // Upsert user — preserve existing role (so doctors/admins aren't reset to USER)
    const user = await db.user.upsert({
      where: { phone },
      update: {
        phoneVerified: true,
        ...(name ? { name } : {}),
      },
      create: {
        phone,
        name: name || "Foydalanuvchi",
        role: "USER" as Role,
        phoneVerified: true,
      },
    });

    const session = await buildSessionUser(user.id);
    if (!session) {
      return Response.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });
    }
    await setSession(session);
    return Response.json({ session });
  } catch (err) {
    console.error("[otp/verify] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
