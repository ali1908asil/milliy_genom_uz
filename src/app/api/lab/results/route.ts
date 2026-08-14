// POST /api/lab/results — LAB uploads result on patient's behalf (white-label)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { labResultSchema } from "@/lib/validation";
import { requireRole } from "@/lib/auth";
import { interpretResult } from "@/lib/interpret";
import { mapResult } from "@/lib/mappers";
import type { Role } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("LAB", "ADMIN");
    const body = await req.json().catch(() => ({}));
    const parsed = labResultSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }
    const { patientName, patientPhone, takenAt, markers } = parsed.data;

    // Upsert patient (role=USER, no consent — patient must register + consent to view)
    const patient = await db.user.upsert({
      where: { phone: patientPhone },
      update: { name: patientName },
      create: {
        phone: patientPhone,
        name: patientName,
        role: "USER" as Role,
        phoneVerified: false,
      },
    });

    // Create HealthResult (source = LAB_API)
    const result = await db.healthResult.create({
      data: {
        userId: patient.id,
        source: "LAB_API",
        status: "PENDING",
        labId: session.labId,
        takenAt: takenAt ? new Date(takenAt) : null,
      },
    });

    // Interpret
    const outcome = await interpretResult(result.id, markers);
    const { markers: markerViews, interpretation, aiModel } = outcome;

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

    const interp = await db.interpretation.create({
      data: {
        resultId: result.id,
        summaryUz: interpretation.summaryUz,
        nextStepUz: interpretation.nextStepUz,
        aiModel,
        guardrailPassed: interpretation.guardrailPassed,
        needsDoctorReview: interpretation.needsDoctorReview,
      },
    });

    await db.healthResult.update({
      where: { id: result.id },
      data: { status: "INTERPRETED" },
    });

    if (interpretation.needsDoctorReview) {
      await db.auditLog.create({
        data: { interpretId: interp.id, verdict: "PENDING" },
      });
    }

    const fresh = await db.healthResult.findUnique({
      where: { id: result.id },
      include: { markers: true, interpretation: true },
    });

    return Response.json({
      result: fresh ? mapResult(fresh) : null,
      patientHasAccount: patient.phoneVerified,
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[lab/results POST] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
