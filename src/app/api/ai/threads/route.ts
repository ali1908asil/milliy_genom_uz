// GET /api/ai/threads — list user's AI chat threads with messages
import { db } from "@/lib/db";
import { requireConsent } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireConsent();
    const threads = await db.aiThread.findMany({
      where: { userId: session.id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    return Response.json({
      threads: threads.map((t) => ({
        id: t.id,
        resultId: t.resultId,
        createdAt: t.createdAt.toISOString(),
        messages: t.messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          guardrailFlag: m.guardrailFlag,
          createdAt: m.createdAt.toISOString(),
        })),
      })),
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[ai/threads] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
