// GET /api/lab/dashboard — aggregate metrics for the lab
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireRole("LAB", "ADMIN");
    const labId = session.labId;

    // All results sent by this lab (ADMIN with no labId sees all)
    const where = labId ? { labId } : {};
    const results = await db.healthResult.findMany({
      where,
      select: {
        id: true,
        userId: true,
        createdAt: true,
        takenAt: true,
        source: true,
        status: true,
        markers: { select: { code: true, nameUz: true, flag: true } },
      },
    });

    const now = Date.now();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const totalResults = results.length;
    const distinctPatients = new Set(results.map((r) => r.userId));
    const totalPatients = distinctPatients.size;
    const resultsLast30Days = results.filter(
      (r) => r.createdAt >= thirtyDaysAgo
    ).length;

    // Top markers (by code) with nameUz
    const markerCounts: Record<string, { count: number; nameUz: string }> = {};
    for (const r of results) {
      for (const m of r.markers) {
        if (!markerCounts[m.code]) {
          markerCounts[m.code] = { count: 0, nameUz: m.nameUz };
        }
        markerCounts[m.code].count += 1;
      }
    }
    const topMarkers = Object.entries(markerCounts)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 10)
      .map(([code, info]) => ({
        code,
        nameUz: info.nameUz,
        count: info.count,
      }));

    // Retention: patients with >1 result
    const perPatient: Record<string, number> = {};
    for (const r of results) {
      perPatient[r.userId] = (perPatient[r.userId] ?? 0) + 1;
    }
    const retentionCount = Object.values(perPatient).filter((n) => n > 1).length;
    const retentionRate = totalPatients > 0 ? retentionCount / totalPatients : 0;

    // Recent results (last 20) for the table
    const recentResults = [...results]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 20)
      .map(async (r) => {
        const patient = await db.user.findUnique({
          where: { id: r.userId },
          select: { name: true },
        });
        return {
          id: r.id,
          patientName: patient?.name ?? "—",
          takenAt: r.takenAt ? r.takenAt.toISOString() : null,
          createdAt: r.createdAt.toISOString(),
          markersCount: r.markers.length,
          flags: r.markers.map((m) => m.flag),
          status: r.status,
        };
      });

    const resolvedRecent = await Promise.all(recentResults);

    return Response.json({
      totalPatients,
      totalResults,
      results30d: resultsLast30Days,
      topMarkers,
      retention: Math.round(retentionRate * 100),
      recentResults: resolvedRecent,
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[lab/dashboard] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
