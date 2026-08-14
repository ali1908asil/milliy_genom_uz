// PUT & DELETE /api/kb/[key] — update entry (ADMIN/DOCTOR) / soft-delete (ADMIN)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { kbEntrySchema } from "@/lib/validation";
import { requireRole } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const session = await requireRole("ADMIN", "DOCTOR");
    const { key } = await params;
    const body = await req.json().catch(() => ({}));
    const parsed = kbEntrySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const entry = await db.knowledgeEntry.update({
      where: { key: key.toUpperCase() },
      data: {
        nameUz: d.nameUz,
        nameRu: d.nameRu,
        category: d.category,
        refLow: d.refLow ?? null,
        refHigh: d.refHigh ?? null,
        unit: d.unit,
        explainUz: d.explainUz,
        explainRu: d.explainRu,
        lowMeansUz: d.lowMeansUz ?? "",
        highMeansUz: d.highMeansUz ?? "",
        nextStepUz: d.nextStepUz ?? "",
        approvedBy: session.id,
        approvedAt: new Date(),
      },
    });
    return Response.json({ entry });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[kb/[key] PUT] error", err);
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
    await db.knowledgeEntry.update({
      where: { key: key.toUpperCase() },
      data: { isActive: false },
    });
    return Response.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[kb/[key] DELETE] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
