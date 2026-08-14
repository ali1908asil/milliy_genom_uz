// GET /api/results/[id] — fetch single result with IDOR protection
import { db } from "@/lib/db";
import { requireAuth, requireConsent } from "@/lib/auth";
import { mapResult } from "@/lib/mappers";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Health-data endpoint: enforce consent for USER role (staff exempt inside requireConsent).
    const session = await requireConsent();
    const { id } = await params;

    const result = await db.healthResult.findUnique({
      where: { id },
      include: { markers: true, interpretation: true },
    });
    if (!result) {
      return Response.json({ error: "Natija topilmadi" }, { status: 404 });
    }

    // IDOR: USER can only access own results. Staff (DOCTOR/ADMIN) can access any.
    if (session.role === "USER" && result.userId !== session.id) {
      return Response.json({ error: "Ruxsat yo'q" }, { status: 403 });
    }

    return Response.json({ result: mapResult(result) });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[results/[id] GET] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
