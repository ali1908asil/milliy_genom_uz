// GET /api/consent/text — public, returns current consent version + Uzbek text
import { CONSENT_VERSION, CONSENT_TEXT_UZ } from "@/lib/config";

export async function GET() {
  return Response.json({
    version: CONSENT_VERSION,
    textUz: CONSENT_TEXT_UZ,
  });
}
