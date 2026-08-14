// GET /api/admin/leads — list recent leads
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    await requireRole("ADMIN");

    const leads = await db.lead.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
    });

    return Response.json({
      leads: leads.map((l) => ({
        id: l.id,
        name: l.name,
        phone: l.phone,
        type: l.type,
        message: l.message,
        createdAt: l.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[admin/leads] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
