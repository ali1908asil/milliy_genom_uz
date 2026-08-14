// GET /api/admin/audit — list all audit logs with related entities
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    await requireRole("ADMIN");

    // AuditLog has no Prisma relations — fetch related entities manually
    const logs = await db.auditLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
    });

    const interpretIds = logs
      .map((l) => l.interpretId)
      .filter(Boolean) as string[];
    const aiMessageIds = logs
      .map((l) => l.aiMessageId)
      .filter(Boolean) as string[];
    const doctorIds = logs
      .map((l) => l.doctorId)
      .filter(Boolean) as string[];

    const [interpretations, aiMessages, doctors] = await Promise.all([
      interpretIds.length
        ? db.interpretation.findMany({
            where: { id: { in: interpretIds } },
            include: { result: true },
          })
        : Promise.resolve([] as Awaited<ReturnType<typeof db.interpretation.findMany<{ include: { result: true } }>>>),
      aiMessageIds.length
        ? db.aiMessage.findMany({
            where: { id: { in: aiMessageIds } },
            include: { thread: true },
          })
        : Promise.resolve([] as Awaited<ReturnType<typeof db.aiMessage.findMany<{ include: { thread: true } }>>>),
      doctorIds.length
        ? db.user.findMany({
            where: { id: { in: doctorIds } },
            select: { id: true, name: true },
          })
        : Promise.resolve([] as { id: string; name: string }[]),
    ]);

    const interpMap = new Map(interpretations.map((i) => [i.id, i] as [string, typeof i]));
    const msgMap = new Map(aiMessages.map((m) => [m.id, m] as [string, typeof m]));
    const doctorMap = new Map(doctors.map((d) => [d.id, d.name] as [string, string]));

    // Fetch patient user names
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

    return Response.json({
      logs: logs.map((l) => {
        const interp = l.interpretId ? interpMap.get(l.interpretId) : null;
        const msg = l.aiMessageId ? msgMap.get(l.aiMessageId) : null;
        const userId = interp?.result.userId ?? msg?.thread.userId ?? "";
        return {
          id: l.id,
          verdict: l.verdict,
          note: l.note,
          createdAt: l.createdAt.toISOString(),
          doctorId: l.doctorId,
          doctorName: l.doctorId ? doctorMap.get(l.doctorId) ?? "—" : null,
          interpretId: l.interpretId,
          aiMessageId: l.aiMessageId,
          summaryUz: interp?.summaryUz ?? msg?.content ?? null,
          nextStepUz: interp?.nextStepUz ?? null,
          resultId: interp?.resultId ?? null,
          userName: userId ? userMap.get(userId) ?? "—" : "—",
        };
      }),
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[admin/audit] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
