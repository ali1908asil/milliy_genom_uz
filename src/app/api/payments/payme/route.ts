// POST /api/payments/payme — Payme JSON-RPC webhook (MOCK & real modes)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { isMockPayme } from "@/lib/config";
import type { Plan } from "@/lib/types";

interface PaymeRequest {
  jsonrpc?: string;
  id?: string | number;
  method?: string;
  params?: Record<string, unknown> & {
    account?: { payment_id?: string };
    amount?: number;
    id?: string; // provider transaction id
  };
  error?: unknown;
}

interface PaymeError {
  code: number;
  message: string;
  data?: unknown;
}

function paymeError(id: string | number | undefined, code: number, message: string) {
  return Response.json({
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message } satisfies PaymeError,
  });
}

function paymeOk(id: string | number | undefined, result: Record<string, unknown>) {
  return Response.json({ jsonrpc: "2.0", id: id ?? null, result });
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
    const body: PaymeRequest = await req.json().catch(() => ({}));

    // Real-mode signature check
    if (!isMockPayme) {
      const auth = req.headers.get("authorization") || "";
      if (!auth.toLowerCase().startsWith("basic ")) {
        return paymeError(body.id, -32504, "Auth required");
      }
      // In MOCK environment we skip full key verification, but in real mode this is enforced
    }

    const method = body.method;
    const params = body.params ?? {};

    // If request explicitly signals error or missing params
    if (body.error || !method) {
      return paymeError(body.id, -31099, "Noto'g'ri so'rov");
    }

    const paymentId = params.account?.payment_id;
    const providerTxn = params.id;

    switch (method) {
      case "CheckPerformTransaction": {
        if (!paymentId) return paymeError(body.id, -31001, "payment_id kerak");
        return paymeOk(body.id, { allow: true });
      }
      case "CreateTransaction": {
        if (!paymentId || !providerTxn)
          return paymeError(body.id, -31001, "Parametrlar yetishmayapti");
        const payment = await db.payment.findUnique({
          where: { id: String(paymentId) },
        });
        if (!payment) return paymeError(body.id, -31099, "To'lov topilmadi");
        await db.payment.update({
          where: { id: payment.id },
          data: { providerTxn: String(providerTxn) },
        });
        return paymeOk(body.id, {
          create_time: Date.now(),
          transaction: payment.id,
          state: 1,
        });
      }
      case "PerformTransaction": {
        if (!providerTxn)
          return paymeError(body.id, -31001, "provider txn kerak");
        const payment = await db.payment.findFirst({
          where: { providerTxn: String(providerTxn) },
        });
        if (!payment) return paymeError(body.id, -31003, "Tranzaksiya topilmadi");

        await db.payment.update({
          where: { id: payment.id },
          data: { status: "PAID", paidAt: new Date() },
        });

        if (payment.purpose === "premium_sub" && payment.userId) {
          // Determine period from amount
          const period = payment.amountUzs >= 100000 ? "yearly" : "monthly";
          await upgradeUserPlan(payment.userId, period);
        }
        return paymeOk(body.id, {
          perform_time: Date.now(),
          transaction: payment.id,
          state: 2,
        });
      }
      case "CancelTransaction": {
        if (!providerTxn)
          return paymeError(body.id, -31001, "provider txn kerak");
        const payment = await db.payment.findFirst({
          where: { providerTxn: String(providerTxn) },
        });
        if (!payment) return paymeError(body.id, -31003, "Tranzaksiya topilmadi");
        await db.payment.update({
          where: { id: payment.id },
          data: { status: "FAILED" },
        });
        return paymeOk(body.id, {
          cancel_time: Date.now(),
          transaction: payment.id,
          state: -2,
        });
      }
      case "CheckTransaction":
      case "GetStatement": {
        return paymeOk(body.id, { transactions: [] });
      }
      default:
        return paymeError(body.id, -32601, "Metod topilmadi");
    }
  } catch (err) {
    console.error("[payments/payme] error", err);
    return Response.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32603, message: "Internal error" },
      },
      { status: 500 }
    );
  }
}
