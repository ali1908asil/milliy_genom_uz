// GET /api/admin/kpi — admin KPI dashboard
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export async function GET() {
  try {
    await requireRole("ADMIN");

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [users, results, interpretations, payments, auditLogs] = await Promise.all([
      db.user.findMany({ select: { id: true, role: true, plan: true, createdAt: true } }),
      db.healthResult.findMany({
        select: {
          id: true,
          userId: true,
          createdAt: true,
          markers: { select: { category: true } },
        },
      }),
      db.interpretation.findMany({
        select: { id: true, needsDoctorReview: true, createdAt: true },
      }),
      db.payment.findMany({
        where: { status: "PAID" },
        select: { amountUzs: true, createdAt: true },
      }),
      db.auditLog.findMany({
        select: { verdict: true, note: true },
      }),
    ]);

    // Users by role
    const usersByRole: Record<string, number> = {};
    for (const u of users) {
      usersByRole[u.role] = (usersByRole[u.role] ?? 0) + 1;
    }

    // B-category results count (interpretations flagged needsDoctorReview)
    const bCategoryCount = interpretations.filter((i) => i.needsDoctorReview).length;

    // Paid sum (MRR proxy)
    const paidSum = payments.reduce((acc, p) => acc + p.amountUzs, 0);

    // Audit stats
    const auditStats: Record<string, number> = { PENDING: 0, OK: 0, NEEDS_FIX: 0 };
    let guardrailBlocks = 0;
    for (const a of auditLogs) {
      auditStats[a.verdict] = (auditStats[a.verdict] ?? 0) + 1;
      if (a.note && /taqiqlangan|bloklangan|BLOCKED/i.test(a.note)) guardrailBlocks++;
    }

    // Conversion: free users vs premium users
    const premiumUsers = users.filter((u) => u.plan === "PREMIUM").length;
    const totalUsers = users.length;
    const conversionRate = totalUsers > 0 ? premiumUsers / totalUsers : 0;

    // 30-day retention: users with >1 result within 30 days
    const recentResults = results.filter((r) => r.createdAt >= thirtyDaysAgo);
    const perUser: Record<string, number> = {};
    for (const r of recentResults) {
      perUser[r.userId] = (perUser[r.userId] ?? 0) + 1;
    }
    const retainedUsers = Object.values(perUser).filter((n) => n > 1).length;
    const retentionRate = totalUsers > 0 ? retainedUsers / totalUsers : 0;

    // Recent signups (7 days)
    const recentSignups = users.filter((u) => u.createdAt >= sevenDaysAgo).length;

    // Time series: signups & results per day for last 7 days
    const days: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      days.push(dayKey(d));
    }
    const signups: { date: string; count: number }[] = [];
    const resultsTs: { date: string; count: number }[] = [];
    for (const day of days) {
      signups.push({
        date: day,
        count: users.filter((u) => dayKey(u.createdAt) === day).length,
      });
      resultsTs.push({
        date: day,
        count: results.filter((r) => dayKey(r.createdAt) === day).length,
      });
    }

    return Response.json({
      kpis: {
        usersByRole,
        totalUsers,
        totalResults: results.length,
        totalInterpretations: interpretations.length,
        bCategoryResults: bCategoryCount,
        paidSumUzs: paidSum,
        auditStats,
        guardrailBlocks,
        conversionRate: Number(conversionRate.toFixed(3)),
        retentionRate: Number(retentionRate.toFixed(3)),
        recentSignups7d: recentSignups,
        premiumUsers,
      },
      timeseries: {
        signups,
        results: resultsTs,
      },
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[admin/kpi] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
