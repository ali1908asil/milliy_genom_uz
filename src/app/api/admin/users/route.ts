// GET /api/admin/users — list all users (paginated, phone masked)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/config";

function maskPhone(phone: string): string {
  if (phone.length < 7) return phone;
  return phone.slice(0, 5) + "***" + phone.slice(-4);
}

export async function GET(req: NextRequest) {
  try {
    await requireRole("ADMIN");

    const url = new URL(req.url);
    const cursor = url.searchParams.get("cursor");
    const limit = 50;

    const users = await db.user.findMany({
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        phone: true,
        role: true,
        plan: true,
        planUntil: true,
        createdAt: true,
        consent: { select: { isActive: true, version: true } },
      },
    });

    const hasMore = users.length > limit;
    const sliced = hasMore ? users.slice(0, limit) : users;
    const nextCursor = hasMore ? sliced[sliced.length - 1].id : null;

    return Response.json({
      users: sliced.map((u) => ({
        id: u.id,
        name: u.name,
        phone: maskPhone(u.phone),
        role: u.role,
        plan: u.plan,
        planUntil: u.planUntil ? u.planUntil.toISOString() : null,
        createdAt: u.createdAt.toISOString(),
        hasConsent:
          !!u.consent && u.consent.isActive && u.consent.version === CONSENT_VERSION,
      })),
      nextCursor,
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[admin/users] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
