// POST /api/auth/demo-login — dev helper: bypass OTP for demo accounts
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { sendOtpSchema } from "@/lib/validation";
import { DEMO_ACCOUNTS, OTP_TTL_MINUTES } from "@/lib/config";
import { buildSessionUser, setSession } from "@/lib/auth";
import type { Role } from "@/lib/types";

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

    const isDemo = Object.values(DEMO_ACCOUNTS).includes(phone);
    if (!isDemo) {
      return Response.json(
        { error: "Demo kirish faqat demo akkauntlar uchun" },
        { status: 403 }
      );
    }

    // Generate + immediately consume an OTP and log in user
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
    await db.otpCode.create({ data: { phone, code, expiresAt, consumed: true } });

    // Make sure the seeded demo user exists (role preserved)
    const existing = await db.user.findUnique({ where: { phone } });
    if (!existing) {
      // Should not happen because seed created them — but be safe
      await db.user.create({
        data: { phone, name: "Demo", role: "USER" as Role, phoneVerified: true },
      });
    } else {
      await db.user.update({
        where: { id: existing.id },
        data: { phoneVerified: true },
      });
    }

    const session = await buildSessionUser(existing?.id ?? (await db.user.findUnique({ where: { phone } }))!.id);
    if (!session) {
      return Response.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });
    }
    await setSession(session);
    return Response.json({ session });
  } catch (err) {
    console.error("[auth/demo-login] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
