// GET /api/corp/dashboard — anonymous aggregate metrics for corp
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireRole("CORP", "ADMIN");
    const corpId = session.corpId;

    // All users in this corp (ADMIN with no corpId sees all users)
    const userWhere = corpId ? { corpId } : {};
    const users = await db.user.findMany({
      where: userWhere,
      select: { id: true },
    });
    const userIds = users.map((u) => u.id);
    const totalUsers = users.length;

    if (userIds.length === 0) {
      return Response.json({
        totalUsers: 0,
        totalResults: 0,
        checkedInPercent: 0,
        flagDistribution: { GREEN: 0, YELLOW: 0, RED: 0, GREY: 0 },
        topCategories: [],
        insights: { greenCount: 0, yellowCount: 0, redCount: 0 },
      });
    }

    const results = await db.healthResult.findMany({
      where: { userId: { in: userIds } },
      select: {
        id: true,
        userId: true,
        markers: { select: { flag: true, category: true } },
      },
    });

    // Flag distribution + insights
    const flagDistribution: Record<string, number> = {
      GREEN: 0,
      YELLOW: 0,
      RED: 0,
      GREY: 0,
    };
    const categoryCounts: Record<string, number> = {};
    for (const r of results) {
      for (const m of r.markers) {
        flagDistribution[m.flag] = (flagDistribution[m.flag] ?? 0) + 1;
        categoryCounts[m.category] = (categoryCounts[m.category] ?? 0) + 1;
      }
    }
    const topCategories = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([category, count]) => ({ category, count }));

    // Users who have at least one result (checked in)
    const usersWithResults = new Set(results.map((r) => r.userId));
    const checkedInPercent =
      totalUsers > 0
        ? Math.round((usersWithResults.size / totalUsers) * 100)
        : 0;

    return Response.json({
      totalUsers,
      totalResults: results.length,
      checkedInPercent,
      flagDistribution,
      topCategories,
      insights: {
        greenCount: flagDistribution.GREEN,
        yellowCount: flagDistribution.YELLOW,
        redCount: flagDistribution.RED,
      },
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[corp/dashboard] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
