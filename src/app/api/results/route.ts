// GET & POST /api/results — list user results / create new manual result
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { manualResultSchema } from "@/lib/validation";
import { FREE_RESULT_LIMIT } from "@/lib/config";
import { requireConsent } from "@/lib/auth";
import { interpretResult } from "@/lib/interpret";
import { mapResult } from "@/lib/mappers";

export async function GET() {
  try {
    const session = await requireConsent();
    const results = await db.healthResult.findMany({
      where: { userId: session.id },
      include: {
        markers: true,
        interpretation: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ results: results.map(mapResult) });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[results GET] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireConsent();
    const body = await req.json().catch(() => ({}));
    const parsed = manualResultSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }

    // Freemium limit check
    if (session.plan === "FREE") {
      const count = await db.healthResult.count({
        where: { userId: session.id },
      });
      if (count >= FREE_RESULT_LIMIT) {
        return Response.json(
          {
            error:
              "Bepul rejimda 1 ta natija sharhlash mumkin. Premium obunaga o'ting.",
            code: "FREE_LIMIT",
          },
          { status: 403 }
        );
      }
    }

    const { takenAt, markers } = parsed.data;

    // Create HealthResult (PENDING) — markers saved after interpretation
    const result = await db.healthResult.create({
      data: {
        userId: session.id,
        source: "MANUAL",
        status: "PENDING",
        takenAt: takenAt ? new Date(takenAt) : null,
      },
    });

    // Run interpretation (pure compute, no DB writes)
    const outcome = interpretResult(result.id, markers);

    const { markers: markerViews, interpretation, aiModel } = await outcome;

    // Save Marker rows with computed flag/category
    await db.marker.createMany({
      data: markerViews.map((m) => ({
        resultId: result.id,
        code: m.code,
        nameUz: m.nameUz,
        value: m.value,
        unit: m.unit,
        refLow: m.refLow,
        refHigh: m.refHigh,
        category: m.category,
        flag: m.flag,
        kbEntryKey: m.code,
      })),
    });

    // Save Interpretation
    await db.interpretation.create({
      data: {
        resultId: result.id,
        summaryUz: interpretation.summaryUz,
        nextStepUz: interpretation.nextStepUz,
        aiModel,
        guardrailPassed: interpretation.guardrailPassed,
        needsDoctorReview: interpretation.needsDoctorReview,
      },
    });

    // Update result status
    await db.healthResult.update({
      where: { id: result.id },
      data: { status: "INTERPRETED" },
    });

    // Audit log — pending review if needsDoctorReview (B-category)
    const interp = await db.interpretation.findUnique({
      where: { resultId: result.id },
    });
    if (interp) {
      await db.auditLog.create({
        data: {
          interpretId: interp.id,
          verdict: "PENDING",
        },
      });
    }

    // Re-fetch with relations
    const fresh = await db.healthResult.findUnique({
      where: { id: result.id },
      include: { markers: true, interpretation: true },
    });
    return Response.json({ result: fresh ? mapResult(fresh) : null });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[results POST] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
