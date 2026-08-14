// GET & POST /api/doctor/audit — list pending audit items / submit verdict
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { auditVerdictSchema } from "@/lib/validation";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    await requireRole("DOCTOR", "ADMIN");

    // AuditLog has no Prisma relations defined — fetch related entities manually
    const logs = await db.auditLog.findMany({
      where: { verdict: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    const interpretIds = logs
      .map((l) => l.interpretId)
      .filter(Boolean) as string[];
    const aiMessageIds = logs
      .map((l) => l.aiMessageId)
      .filter(Boolean) as string[];

    const [interpretations, aiMessages] = await Promise.all([
      interpretIds.length
        ? db.interpretation.findMany({
            where: { id: { in: interpretIds } },
            include: { result: { include: { markers: true } } },
          })
        : Promise.resolve([] as Awaited<ReturnType<typeof db.interpretation.findMany<{ include: { result: { include: { markers: true } } } }>>>),
      aiMessageIds.length
        ? db.aiMessage.findMany({
            where: { id: { in: aiMessageIds } },
            include: { thread: true },
          })
        : Promise.resolve([] as Awaited<ReturnType<typeof db.aiMessage.findMany<{ include: { thread: true } }>>>),
    ]);

    const interpMap = new Map(interpretations.map((i) => [i.id, i] as const));
    const msgMap = new Map(aiMessages.map((m) => [m.id, m] as const));

    // Fetch user names for both result owners and aiMessage thread owners
    const userIds = new Set<string>();
    for (const i of interpretations) userIds.add(i.result.userId);
    for (const m of aiMessages) userIds.add(m.thread.userId);
    const users = userIds.size
      ? await db.user.findMany({
          where: { id: { in: Array.from(userIds) } },
          select: { id: true, name: true },
        })
      : [];
    const userMap = new Map(users.map((u) => [u.id, u.name] as [string, string]));

    const items = logs
      .map((l) => {
        const interp = l.interpretId ? interpMap.get(l.interpretId) : null;
        const msg = l.aiMessageId ? msgMap.get(l.aiMessageId) : null;
        const needsReview = interp?.needsDoctorReview ?? false;
        const userId = interp?.result.userId ?? msg?.thread.userId ?? "";
        return {
          id: l.id,
          verdict: l.verdict,
          createdAt: l.createdAt.toISOString(),
          needsDoctorReview: needsReview,
          userName: userId ? userMap.get(userId) ?? "—" : "—",
          kind: interp ? "interpretation" : msg ? "ai_message" : "other",
          summaryUz: interp?.summaryUz ?? msg?.content ?? "",
          nextStepUz: interp?.nextStepUz ?? null,
          resultId: interp?.resultId ?? null,
          resultMarkers: interp?.result?.markers ?? [],
          aiMessageId: l.aiMessageId ?? null,
        };
      })
      .sort((a, b) => {
        if (a.needsDoctorReview !== b.needsDoctorReview) {
          return a.needsDoctorReview ? -1 : 1;
        }
        return a.createdAt.localeCompare(b.createdAt);
      });

    return Response.json({ items });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[doctor/audit GET] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("DOCTOR", "ADMIN");
    const body = await req.json().catch(() => ({}));
    const parsed = auditVerdictSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const { auditLogId, verdict, note } = parsed.data;

    const log = await db.auditLog.findUnique({ where: { id: auditLogId } });
    if (!log) {
      return Response.json({ error: "Audit log topilmadi" }, { status: 404 });
    }

    await db.auditLog.update({
      where: { id: auditLogId },
      data: {
        verdict,
        note: note || null,
        doctorId: session.id,
      },
    });

    // Feedback loop: NEEDS_FIX → mark related KB entries for review
    if (verdict === "NEEDS_FIX" && log.interpretId) {
      const interp = await db.interpretation.findUnique({
        where: { id: log.interpretId },
        include: { result: { include: { markers: true } } },
      });
      if (interp) {
        const codes = interp.result.markers.map((m) => m.code);
        if (codes.length > 0) {
          await db.knowledgeEntry.updateMany({
            where: { key: { in: codes } },
            data: { approvedBy: null, approvedAt: null },
          });
        }
      }
    }

    return Response.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[doctor/audit POST] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
