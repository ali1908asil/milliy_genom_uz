// POST /api/ai/ask — ask AI assistant a question (retrieval-based, guardrail-filtered)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { aiAskSchema } from "@/lib/validation";
import { requireConsent } from "@/lib/auth";
import { validateUserQuestion } from "@/lib/guardrail";
import { aiAssistantAnswer, type ChatTurn } from "@/lib/interpret";
import { checkRateLimit } from "@/lib/rate-limit";
import type { MarkerView, Category } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const session = await requireConsent();

    // Rate limit: har bir foydalanuvchi uchun token bucket (sig'im 10, 0.2/s to'ldirish)
    const rl = checkRateLimit(`ai:${session.id}`, {
      capacity: 10,
      refillPerSec: 0.2,
    });
    if (!rl.allowed) {
      return Response.json(
        { error: "So'rovlar juda ko'p yuborildi. Birozdan so'ng qayta urinib ko'ring." },
        { status: 429 }
      );
    }
    const body = await req.json().catch(() => ({}));
    const parsed = aiAskSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const { threadId, resultId, question } = parsed.data;

    const v = validateUserQuestion(question);
    if (!v.ok) {
      return Response.json({ error: v.reason, code: "GUARDRAIL" }, { status: 400 });
    }

    // Get or create thread
    let thread = threadId
      ? await db.aiThread.findFirst({
          where: { id: threadId, userId: session.id },
        })
      : null;
    if (!thread) {
      thread = await db.aiThread.create({
        data: { userId: session.id, resultId: resultId || null },
      });
    }

    // Multi-turn: oxirgi 8 ta xabar o'qiladi, oxirgi 4 tasi kontekst sifatida uzatiladi
    const prevMessages = await db.aiMessage.findMany({
      where: { threadId: thread.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    });
    const history: ChatTurn[] = prevMessages
      .reverse()
      .slice(-4)
      .map((m) => ({
        role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: m.content,
      }));

    // Save user message
    await db.aiMessage.create({
      data: { threadId: thread.id, role: "user", content: question },
    });

    // Load result markers if provided
    let resultMarkers: MarkerView[] = [];
    if (resultId) {
      const result = await db.healthResult.findFirst({
        where: { id: resultId, userId: session.id },
        include: { markers: true },
      });
      if (result) {
        resultMarkers = result.markers.map((m) => ({
          id: m.id,
          code: m.code,
          nameUz: m.nameUz,
          value: m.value,
          unit: m.unit,
          refLow: m.refLow,
          refHigh: m.refHigh,
          category: m.category as Category,
          flag: m.flag as never,
          refRangeLabel:
            m.refLow != null && m.refHigh != null
              ? `${m.refLow} – ${m.refHigh}`
              : m.refLow != null
              ? `≥ ${m.refLow}`
              : m.refHigh != null
              ? `≤ ${m.refHigh}`
              : "Norma belgilanmagan",
        }));
      }
    }

    // Get AI answer
    const { answer, blocked, reason } = await aiAssistantAnswer(
      question,
      resultMarkers,
      history
    );

    // Save assistant message
    const assistantMsg = await db.aiMessage.create({
      data: {
        threadId: thread.id,
        role: "assistant",
        content: answer,
        guardrailFlag: reason || (blocked ? "BLOCKED" : null),
      },
    });

    // Audit log — pending review
    await db.auditLog.create({
      data: {
        aiMessageId: assistantMsg.id,
        verdict: "PENDING",
      },
    });

    return Response.json({
      threadId: thread.id,
      answer,
      blocked,
      reason,
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[ai/ask] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
