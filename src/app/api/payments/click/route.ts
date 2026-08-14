// POST /api/payments/click — Click merchant webhook (MOCK & real modes)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { isMockClick } from "@/lib/config";
import { createHash } from "crypto";
import type { Plan } from "@/lib/types";

interface ClickBody {
  click_trans_id?: number;
  service_id?: number;
  click_paydoc_id?: number;
  merchant_trans_id?: string;
  amount?: number;
  action?: string;
  error?: number;
  error_note?: string;
  sign_time?: string;
  sign_string?: string;
  params?: { payment_id?: string; account?: { payment_id?: string } };
}

function clickOk(extra: Record<string, unknown> = {}) {
  return Response.json({
    error: 0,
    error_note: "Success",
    ...extra,
  });
}

function clickErr(code: number, note: string) {
  return Response.json({ error: code, error_note: note });
}

async function upgradeUserPlan(userId: string, period: "monthly" | "yearly") {
  const days = period === "yearly" ? 365 : 30;
  const planUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  await db.user.update({
    where: { id: userId },
    data: { plan: "PREMIUM" as Plan, planUntil },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body: ClickBody = await req.json().catch(() => ({}));

    // Real-mode MD5 signature verification
    if (!isMockClick) {
      const secret = process.env.CLICK_SECRET_KEY || "";
      const serviceId = String(body.click_trans_id ?? "");
      const transId = String(body.click_paydoc_id ?? "");
      const merchantTransId = body.merchant_trans_id ?? "";
      const expected = createHash("md5")
        .update(serviceId + transId + merchantTransId + secret)
        .digest("hex");
      if (body.sign_string !== expected) {
        return clickErr(-1, "Noto'g'ri imzo");
      }
    }

    const action = body.action;
    const paymentId =
      body.params?.payment_id || body.params?.account?.payment_id || body.merchant_trans_id;

    if (!paymentId) {
      return clickErr(-5, "payment_id kerak");
    }

    if (action === "prepare") {
      const payment = await db.payment.findUnique({
        where: { id: String(paymentId) },
      });
      if (!payment) return clickErr(-6, "To'lov topilmadi");
      return clickOk({
        click_trans_id: body.click_trans_id ?? 0,
        merchant_trans_id: payment.id,
        merchant_prepare_id: payment.id,
      });
    }

    if (action === "complete") {
      const payment = await db.payment.findUnique({
        where: { id: String(paymentId) },
      });
      if (!payment) return clickErr(-6, "To'lov topilmadi");
      await db.payment.update({
        where: { id: payment.id },
        data: { status: "PAID", paidAt: new Date() },
      });
      if (payment.purpose === "premium_sub" && payment.userId) {
        const period = payment.amountUzs >= 100000 ? "yearly" : "monthly";
        await upgradeUserPlan(payment.userId, period);
      }
      return clickOk({
        click_trans_id: body.click_trans_id ?? 0,
        merchant_trans_id: payment.id,
        merchant_confirm_id: payment.id,
      });
    }

    return clickErr(-7, "Noma'lum action");
  } catch (err) {
    console.error("[payments/click] error", err);
    return Response.json(
      { error: -9, error_note: "Server xatosi" },
      { status: 500 }
    );
  }
}
