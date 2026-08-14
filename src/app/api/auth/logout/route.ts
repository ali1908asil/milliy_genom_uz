// POST /api/auth/logout — clear session cookie
import { clearSession } from "@/lib/auth";

export async function POST() {
  try {
    await clearSession();
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[auth/logout] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
