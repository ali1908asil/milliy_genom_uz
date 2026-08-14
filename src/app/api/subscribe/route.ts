// POST /api/subscribe — create payment + redirect URL (or MOCK auto-activate)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { subscribeSchema } from "@/lib/validation";
import { requireAuth, buildSessionUser, setSession } from "@/lib/auth";
import { PRICING, isMockPayme, isMockClick } from "@/lib/config";
import type { Plan } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json().catch(() => ({}));
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const { provider, period } = parsed.data;

    const amountUzs =
      period === "yearly" ? PRICING.premiumYearly : PRICING.premiumMonthly;

    const payment = await db.payment.create({
      data: {
        userId: session.id,
        provider,
        amountUzs,
        purpose: "premium_sub",
        status: "PENDING",
      },
    });

    // MOCK: auto-activate premium immediately
    const mockProvider = provider === "PAYME" ? isMockPayme : provider === "CLICK" ? isMockClick : true;
    if (mockProvider) {
      const days = period === "yearly" ? 365 : 30;
      const planUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      await db.payment.update({
        where: { id: payment.id },
        data: { status: "PAID", paidAt: new Date() },
      });
      await db.user.update({
        where: { id: session.id },
        data: { plan: "PREMIUM" as Plan, planUntil },
      });
      // Refresh session cookie so new plan is reflected immediately
      const refreshed = await buildSessionUser(session.id);
      if (refreshed) await setSession(refreshed);
      return Response.json({
        paymentId: payment.id,
        mock: true,
        paid: true,
        redirectUrl: null,
        message: "MOCK to'lov — premium faollashtirildi",
        session: refreshed,
      });
    }

    // Real mode: build provider checkout URL (relative path; gateway will route)
    const redirectUrl =
      provider === "PAYME"
        ? `/api/payments/payme?payment_id=${payment.id}`
        : provider === "CLICK"
        ? `/api/payments/click?payment_id=${payment.id}`
        : null;

    return Response.json({
      paymentId: payment.id,
      mock: false,
      paid: false,
      redirectUrl,
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[subscribe] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
