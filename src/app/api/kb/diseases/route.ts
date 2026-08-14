// GET & POST /api/kb/diseases — list disease KB (public) / create (ADMIN/DOCTOR)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { diseaseEntrySchema } from "@/lib/validation";
import { requireRole } from "@/lib/auth";

function serialize(e: {
  key: string; nameUz: string; nameRu: string; category: string; severity: string;
  relatedMarkers: string; symptomsUz: string; riskFactorsUz: string; nextStepUz: string;
  localContextUz: string; preventionUz: string; explainUz: string; explainRu: string;
  isActive: boolean; approvedBy: string | null; approvedAt: Date | null;
}) {
  let markers: string[] = [];
  try { markers = JSON.parse(e.relatedMarkers); } catch { markers = []; }
  return {
    key: e.key,
    nameUz: e.nameUz,
    nameRu: e.nameRu,
    category: e.category,
    severity: e.severity,
    relatedMarkers: markers,
    symptomsUz: e.symptomsUz,
    riskFactorsUz: e.riskFactorsUz,
    nextStepUz: e.nextStepUz,
    localContextUz: e.localContextUz,
    preventionUz: e.preventionUz,
    explainUz: e.explainUz,
    explainRu: e.explainRu,
    isActive: e.isActive,
    approvedBy: e.approvedBy,
    approvedAt: e.approvedAt ? e.approvedAt.toISOString() : null,
  };
}

export async function GET() {
  try {
    const entries = await db.diseaseEntry.findMany({
      where: { isActive: true },
      orderBy: { key: "asc" },
    });
    return Response.json({ entries: entries.map(serialize) });
  } catch (err) {
    console.error("[kb/diseases GET] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("ADMIN", "DOCTOR");
    const body = await req.json().catch(() => ({}));
    const parsed = diseaseEntrySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const entry = await db.diseaseEntry.create({
      data: {
        key: d.key.toUpperCase(),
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
        isActive: true,
      },
    });
    return Response.json({ entry: serialize(entry) });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[kb/diseases POST] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
