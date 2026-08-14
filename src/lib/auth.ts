// Session & RBAC — cookie-based session, role checks, consent gate
import { cookies } from "next/headers";
import { db } from "./db";
import type { Role, SessionUser, Locale, Plan } from "./types";
import { CONSENT_VERSION } from "./config";

const SESSION_COOKIE = "mg_session";
const SESSION_TTL_DAYS = 7;

/**
 * Get current session user from cookie.
 * Returns null if not authenticated.
 */
export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64").toString("utf-8")
    ) as SessionUser;
    if (!parsed.id || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Set session cookie (base64-encoded JSON).
 */
export async function setSession(user: SessionUser) {
  const store = await cookies();
  const encoded = Buffer.from(JSON.stringify(user), "utf-8").toString("base64");
  store.set(SESSION_COOKIE, encoded, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });
}

/**
 * Clear session cookie (logout).
 */
export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/**
 * Build SessionUser from DB User row (and check consent).
 */
export async function buildSessionUser(userId: string): Promise<SessionUser | null> {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { consent: true },
  });
  if (!user) return null;
  const activeConsent =
    user.consent && user.consent.isActive && user.consent.version === CONSENT_VERSION;
  return {
    id: user.id,
    role: user.role as Role,
    name: user.name,
    phone: user.phone,
    locale: (user.locale as Locale) || "uz",
    plan: (user.plan as Plan) || "FREE",
    planUntil: user.planUntil ? user.planUntil.toISOString() : null,
    labId: user.labId,
    corpId: user.corpId,
    hasConsent: !!activeConsent,
  };
}

/**
 * Require authentication — throws Response(401) if not authenticated.
 */
export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Response(JSON.stringify({ error: "Avtorizatsiya talab qilinadi" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  return session;
}

/**
 * Require specific role(s).
 */
export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const session = await requireAuth();
  if (!roles.includes(session.role)) {
    throw new Response(
      JSON.stringify({ error: "Ruxsat yo'q (talab qilinadigan rol: " + roles.join("/") + ")" }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }
  return session;
}

/**
 * Consent gate — blocks health-data endpoints without active consent.
 * Staff roles (DOCTOR/LAB/CORP/ADMIN) are EXEMPT — they access operational
 * or anonymized data, not personal patient data needing patient's consent.
 */
export async function requireConsent(): Promise<SessionUser> {
  const session = await requireAuth();
  // Staff roles bypass patient consent gate
  if (
    session.role === "DOCTOR" ||
    session.role === "LAB" ||
    session.role === "CORP" ||
    session.role === "ADMIN"
  ) {
    return session;
  }
  if (!session.hasConsent) {
    throw new Response(
      JSON.stringify({
        error: "Sog'liq ma'lumotiga kirish uchun rozilik (consent) talab qilinadi",
        code: "CONSENT_REQUIRED",
      }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }
  return session;
}

/**
 * Get client IP for logging.
 */
export function getClientIp(req: Request): string | null {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return null;
}
