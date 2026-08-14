// GET & POST /api/kb — list KB (public) / create entry (ADMIN/DOCTOR)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { kbEntrySchema } from "@/lib/validation";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    const entries = await db.knowledgeEntry.findMany({
      where: { isActive: true },
      orderBy: { key: "asc" },
    });
    return Response.json({
      entries: entries.map((e) => ({
        key: e.key,
        nameUz: e.nameUz,
        nameRu: e.nameRu,
        category: e.category,
        refLow: e.refLow,
        refHigh: e.refHigh,
        unit: e.unit,
        explainUz: e.explainUz,
        explainRu: e.explainRu,
        lowMeansUz: e.lowMeansUz,
        highMeansUz: e.highMeansUz,
        nextStepUz: e.nextStepUz,
        approvedBy: e.approvedBy,
        approvedAt: e.approvedAt ? e.approvedAt.toISOString() : null,
        isActive: e.isActive,
      })),
    });
  } catch (err) {
    console.error("[kb GET] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("ADMIN", "DOCTOR");
    const body = await req.json().catch(() => ({}));
    const parsed = kbEntrySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const entry = await db.knowledgeEntry.create({
      data: {
        key: d.key.toUpperCase(),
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
        isActive: true,
      },
    });
    return Response.json({ entry });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[kb POST] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
