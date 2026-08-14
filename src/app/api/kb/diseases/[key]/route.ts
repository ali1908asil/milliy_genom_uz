// PUT & DELETE /api/kb/diseases/[key] — update (ADMIN/DOCTOR) / soft-delete (ADMIN)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { diseaseEntrySchema } from "@/lib/validation";
import { requireRole } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const session = await requireRole("ADMIN", "DOCTOR");
    const { key } = await params;
    const body = await req.json().catch(() => ({}));
    const parsed = diseaseEntrySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const entry = await db.diseaseEntry.update({
      where: { key: key.toUpperCase() },
      data: {
        nameUz: d.nameUz,
        nameRu: d.nameRu,
        category: d.category,
        severity: d.severity,
        relatedMarkers: JSON.stringify(d.relatedMarkers.map((m) => m.toUpperCase())),
        symptomsUz: d.symptomsUz,
        riskFactorsUz: d.riskFactorsUz,
        nextStepUz: d.nextStepUz,
        localContextUz: d.localContextUz,
        preventionUz: d.preventionUz,
        explainUz: d.explainUz ?? "",
        explainRu: d.explainRu ?? "",
        approvedBy: session.id,
        approvedAt: new Date(),
      },
    });
    return Response.json({ ok: true, key: entry.key });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[kb/diseases/[key] PUT] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    await requireRole("ADMIN");
    const { key } = await params;
    await db.diseaseEntry.update({
      where: { key: key.toUpperCase() },
      data: { isActive: false },
    });
    return Response.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[kb/diseases/[key] DELETE] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
