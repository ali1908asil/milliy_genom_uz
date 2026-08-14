// GET /api/admin/payments — list recent payments (with user name)
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    await requireRole("ADMIN");

    // Payment has no Prisma relations — fetch users separately
    const payments = await db.payment.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
    });

    const userIds = Array.from(
      new Set(payments.map((p) => p.userId).filter(Boolean) as string[])
    );
    const users = userIds.length
      ? await db.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, name: true },
        })
      : [];
    const userMap = new Map(users.map((u) => [u.id, u.name]));

    return Response.json({
      payments: payments.map((p) => ({
        id: p.id,
        userId: p.userId,
        userName: p.userId ? userMap.get(p.userId) ?? "—" : "—",
        provider: p.provider,
        amountUzs: p.amountUzs,
        purpose: p.purpose,
        status: p.status,
        providerTxn: p.providerTxn,
        createdAt: p.createdAt.toISOString(),
        paidAt: p.paidAt ? p.paidAt.toISOString() : null,
      })),
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[admin/payments] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
