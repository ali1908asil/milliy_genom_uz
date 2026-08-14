// POST & DELETE /api/consent — accept or revoke consent (USER)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { consentSchema } from "@/lib/validation";
import { CONSENT_VERSION } from "@/lib/config";
import {
  requireAuth,
  buildSessionUser,
  setSession,
  getClientIp,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json().catch(() => ({}));
    const parsed = consentSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Noto'g'ri so'rov" },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    await db.consent.upsert({
      where: { userId: session.id },
      update: {
        version: CONSENT_VERSION,
        acceptedAt: new Date(),
        ipAddress: ip,
        isActive: true,
        revokedAt: null,
      },
      create: {
        userId: session.id,
        version: CONSENT_VERSION,
        acceptedAt: new Date(),
        ipAddress: ip,
        isActive: true,
      },
    });

    const refreshed = await buildSessionUser(session.id);
    if (refreshed) await setSession(refreshed);
    return Response.json({ session: refreshed });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[consent POST] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await requireAuth();
    await db.consent.updateMany({
      where: { userId: session.id, isActive: true },
      data: { isActive: false, revokedAt: new Date() },
    });
    const refreshed = await buildSessionUser(session.id);
    if (refreshed) await setSession(refreshed);
    return Response.json({ session: refreshed });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[consent DELETE] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
