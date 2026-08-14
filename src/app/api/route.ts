// GET /api — health check
export async function GET() {
  return Response.json({
    ok: true,
    name: "Milliy Genom API",
    version: "v1.0",
  });
}
