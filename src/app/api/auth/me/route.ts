// GET /api/auth/me — return current session (no DB call needed)
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    return Response.json({ session });
  } catch (err) {
    console.error("[auth/me] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
