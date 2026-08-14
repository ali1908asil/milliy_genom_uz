// POST /api/leads — public, create a lead (B2B inquiry or user question)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { leadSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const { name, phone, type, message } = parsed.data;

    await db.lead.create({
      data: {
        name,
        phone,
        type,
        message: message ?? null,
      },
    });

    // MOCK: would notify admin via Telegram — skip in MOCK mode
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[leads POST] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
