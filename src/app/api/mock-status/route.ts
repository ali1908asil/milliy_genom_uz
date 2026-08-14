// GET /api/mock-status — admin indicator: which services are in MOCK mode
import { getMockFlags } from "@/lib/config";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    await requireRole("ADMIN");
    return Response.json(getMockFlags());
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[mock-status] error", err);
    return Response.json({ error: "Server xatosi" }, { status: 500 });
  }
}
