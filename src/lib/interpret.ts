// Interpretation engine — the core of the platform
// Flow: marker → KnowledgeBase retrieval → compare to ref range → category+flag → AI explanation (MOCK = KB text) → guardrail

import { db } from "./db";
import { applyGuardrail } from "./guardrail";
import type { Category, Flag, MarkerView, InterpretationView } from "./types";

interface MarkerInput {
  code: string;
  nameUz: string;
  value: number;
  unit: string;
  refLow?: number | null;
  refHigh?: number | null;
}

interface InterpretOutcome {
  markers: MarkerView[];
  interpretation: InterpretationView;
  aiModel: string;
}

/**
 * Compare a value to reference range and determine flag.
 * - value within [refLow, refHigh] → GREEN
 * - value slightly outside (<10% margin) → YELLOW
 * - value significantly outside → RED
 * - no range → GREY (extra check needed)
 */
function computeFlag(
  value: number,
  refLow: number | null,
  refHigh: number | null
): Flag {
  if (refLow == null && refHigh == null) return "GREY";
  if (refLow != null && refHigh != null) {
    if (value >= refLow && value <= refHigh) return "GREEN";
    const margin = (refHigh - refLow) * 0.1 || 0.1;
    if (value < refLow) {
      return refLow - value <= margin ? "YELLOW" : "RED";
    } else {
      return value - refHigh <= margin ? "YELLOW" : "RED";
    }
  }
  if (refLow != null) {
    if (value >= refLow) return "GREEN";
    return refLow - value <= refLow * 0.1 ? "YELLOW" : "RED";
  }
  // refHigh only
  if (value <= refHigh!) return "GREEN";
  return value - refHigh! <= refHigh! * 0.1 ? "YELLOW" : "RED";
}

function formatRefRange(low: number | null, high: number | null): string {
  if (low == null && high == null) return "Norma belgilanmagan";
  if (low != null && high != null) return `${low} – ${high}`;
  if (low != null) return `≥ ${low}`;
  return `≤ ${high}`;
}

/**
 * Main interpretation pipeline.
 * 1. For each marker: retrieve KB entry by code → use KB ref range if user didn't provide → compute flag → keep category from KB.
 * 2. Build summary from KB explainUz + low/high means.
 * 3. Build nextStep from KB nextStepUz.
 * 4. Apply guardrail to summary.
 * 5. needsDoctorReview = true if any B-category marker.
 *
 * AI is retrieval-based: in MOCK mode returns KB text verbatim (this is correct behavior per spec).
 */
export async function interpretResult(
  resultId: string,
  markerInputs: MarkerInput[]
): Promise<InterpretOutcome> {
  // Batch-fetch KB entries
  const codes = markerInputs.map((m) => m.code.toUpperCase());
  const kbEntries = await db.knowledgeEntry.findMany({
    where: { key: { in: codes }, isActive: true },
  });
  const kbMap = new Map(kbEntries.map((k) => [k.key, k]));

  const markerViews: MarkerView[] = [];
  const summaryParts: string[] = [];
  const categories: Category[] = [];
  let nextStep = "Natijalaringizni shifokoringiz bilan muhokama qiling.";
  const aiModel = process.env.LLM_API_KEY ? "milliy-genom-llm-v1" : "MOCK-retrieval-v1";

  for (const m of markerInputs) {
    const kb = kbMap.get(m.code.toUpperCase());
    const refLow = m.refLow ?? kb?.refLow ?? null;
    const refHigh = m.refHigh ?? kb?.refHigh ?? null;
    const category: Category = (kb?.category as Category) || "A";
    const flag = computeFlag(m.value, refLow, refHigh);

    categories.push(category);

    markerViews.push({
      id: "", // filled by caller
      code: m.code.toUpperCase(),
      nameUz: kb?.nameUz || m.nameUz,
      value: m.value,
      unit: kb?.unit || m.unit,
      refLow,
      refHigh,
      category,
      flag,
      refRangeLabel: formatRefRange(refLow, refHigh),
    });

    // Build per-marker explanation from KB (retrieval-based)
    if (kb) {
      let part = `${kb.nameUz} (${m.value} ${kb.unit})`;
      if (flag === "GREEN") {
        part += ` — norma chegarasida. ${kb.explainUz}`;
      } else if (flag === "YELLOW") {
        part += ` — norma chegarasiga yaqin, e'tibor talab qiladi. ${
          m.value < (refLow ?? 0) ? kb.lowMeansUz : kb.highMeansUz
        }`;
      } else if (flag === "RED") {
        part += ` — normadan chetda, shifokor bilan maslahatlashing. ${
          m.value < (refLow ?? 0) ? kb.lowMeansUz : kb.highMeansUz
        }`;
      } else {
        part += ` — qo'shimcha tekshiruv kerak. ${kb.explainUz}`;
      }
      summaryParts.push(part);

      // Use the most urgent nextStep
      if (flag === "RED" || (flag === "YELLOW" && category === "B")) {
        nextStep = kb.nextStepUz || nextStep;
      }
    } else {
      // No KB entry — safe generic message (AI never fabricates)
      summaryParts.push(
        `${m.nameUz} (${m.value} ${m.unit}) — bilim bazasida to'liq ma'lumot yo'q. Shifokoringiz bilan maslahatlashing.`
      );
    }
  }

  const rawSummary =
    summaryParts.length > 0
      ? summaryParts.join("\n\n")
      : "Natijangiz qabul qilindi. Tafsilotlar uchun shifokoringiz bilan maslahatlashing.";

  // Guardrail filter (always passes for retrieval-based, but enforces disclaimer + detects B-category)
  const guard = applyGuardrail(rawSummary, { categories });

  const interpretation: InterpretationView = {
    summaryUz: guard.filteredContent,
    nextStepUz: nextStep,
    aiModel,
    guardrailPassed: guard.passed,
    needsDoctorReview: guard.needsDoctorReview || categories.includes("B"),
    createdAt: new Date().toISOString(),
  };

  return { markers: markerViews, interpretation, aiModel };
}

/**
 * AI Assistant — retrieval-based Q&A.
 * In MOCK mode: returns KB text relevant to the markers in the result.
 * Never fabricates medical claims. Always redirects to doctor.
 */
export async function aiAssistantAnswer(
  question: string,
  resultMarkers: MarkerView[],
  history: ChatTurn[] = []
): Promise<{ answer: string; blocked: boolean; reason: string | null }> {
  // Retrieve KB entries for the result's markers
  const codes = resultMarkers.map((m) => m.code);
  const kbEntries = await db.knowledgeEntry.findMany({
    where: { key: { in: codes }, isActive: true },
  });

  const q = question.toLowerCase();

  // Multi-turn: oxirgi foydalanuvchi xabarlari kontekst sifatida birlashtiriladi
  const historyText = history
    .filter((h) => h.role === "user")
    .slice(-3)
    .map((h) => h.content.toLowerCase())
    .join(" ");
  const qCtx = `${q} ${historyText}`.trim();

  // Intent 1: "qaysi shifokor / qaysi vrach / kim / doktor" → return nextStepUz of most urgent marker
  const doctorIntent =
    q.includes("shifokor") ||
    q.includes("vrach") ||
    q.includes("doktor") ||
    q.includes("mutaxassis") ||
    q.includes("kim") ||
    q.includes("qayerga");
  if (doctorIntent) {
    // Find most urgent marker (RED > YELLOW > others), prefer B-category
    const urgencyOrder: Record<string, number> = { RED: 3, YELLOW: 2, GREEN: 1, GREY: 0 };
    const sorted = [...resultMarkers].sort((a, b) => {
      const ua = urgencyOrder[a.flag] || 0;
      const ub = urgencyOrder[b.flag] || 0;
      if (ub !== ua) return ub - ua;
      // B-category first within same flag
      if (a.category === "B") return -1;
      if (b.category === "B") return 1;
      return 0;
    });
    const urgent = sorted[0];
    const urgentKb = kbEntries.find((k) => k.key === urgent?.code);
    if (urgentKb && urgentKb.nextStepUz) {
      const raw = `Natijangizdagi asosiy e'tibor talab qiluvchi ko'rsatkich: ${urgentKb.nameUz} (${urgent?.value} ${urgentKb.unit}).\n\nKeyingi qadam: ${urgentKb.nextStepUz}`;
      const guard = applyGuardrail(raw, {
        categories: resultMarkers.map((m) => m.category),
      });
      return {
        answer: guard.filteredContent,
        blocked: !guard.passed,
        reason: guard.blockedReason,
      };
    }
  }

  // Intent 2: "norma / to'g'rimi / yaxshimi" → explain whether markers are in range
  const normaIntent =
    q.includes("norma") ||
    q.includes("to'g'ri") ||
    q.includes("yaxshi") ||
    q.includes("qanday") ||
    q.includes("darajasi");
  if (normaIntent) {
    const outOfRange = resultMarkers.filter((m) => m.flag === "RED" || m.flag === "YELLOW");
    const inRange = resultMarkers.filter((m) => m.flag === "GREEN");
    const parts: string[] = [];
    if (inRange.length > 0) {
      parts.push(
        `Norma chegarasida: ${inRange.map((m) => m.nameUz).join(", ")}.`
      );
    }
    if (outOfRange.length > 0) {
      parts.push(
        `E'tibor talab qiladi: ${outOfRange
          .map((m) => `${m.nameUz} (${m.value} ${m.unit})`)
          .join(", ")}.`
      );
    }
    if (parts.length > 0) {
      const raw = parts.join("\n\n");
      const guard = applyGuardrail(raw, {
        categories: resultMarkers.map((m) => m.category),
      });
      return {
        answer: guard.filteredContent,
        blocked: !guard.passed,
        reason: guard.blockedReason,
      };
    }
  }

  // Intent 2.5: "sabab / xavf / nimadan" — kasallik-gipoteza signallari (TASHXIS EMAS)
  const diseaseIntent =
    qCtx.includes("sabab") ||
    qCtx.includes("nimadan") ||
    qCtx.includes("nima bo'lishi") ||
    qCtx.includes("xavf") ||
    qCtx.includes("kasal") ||
    qCtx.includes("ehtimol") ||
    qCtx.includes("bog'liq");
  if (diseaseIntent && resultMarkers.length > 0) {
    const hints = await matchDiseasesForMarkers(resultMarkers);
    if (hints.length > 0) {
      const lines = hints.map(
        (h) =>
          `• ${h.nameUz} — bog'liq ko'rsatkichlar: ${h.matchedMarkers.join(", ")}. Keyingi qadam: ${h.nextStepUz}`
      );
      const raw = `Natijangizdagi normadan chetga chiqqan ko'rsatkichlar quyidagi holatlar bilan bog'liq bo'lishi mumkin (bu faqat yo'naltiruvchi signal):\n\n${lines.join("\n\n")}\n\nAniq xulosani faqat shifokor beradi.`;
      const guard = applyGuardrail(raw, {
        categories: resultMarkers.map((m) => m.category),
      });
      return {
        answer: guard.filteredContent,
        blocked: !guard.passed,
        reason: guard.blockedReason,
      };
    }
  }

  // Intent 3: keyword retrieval — find KB entries matching question keywords
  const relevant = kbEntries.filter(
    (k) =>
      q.includes(k.key.toLowerCase()) ||
      q.includes(k.nameUz.toLowerCase()) ||
      k.explainUz.toLowerCase().split(" ").some((w) => w.length > 4 && q.includes(w)) ||
      k.lowMeansUz?.toLowerCase().split(" ").some((w) => w.length > 4 && q.includes(w)) ||
      k.highMeansUz?.toLowerCase().split(" ").some((w) => w.length > 4 && q.includes(w))
  );

  let raw: string;
  if (relevant.length > 0) {
    raw = relevant
      .slice(0, 3)
      .map((k) => `${k.nameUz}: ${k.explainUz}`)
      .join("\n\n");
  } else {
    // Fallback: safe redirect (never fabricates)
    raw =
      "Savolingiz bo'yicha bilim bazasida aniq ma'lumot topilmadi. Bu platforma tashxis qo'ymaydi va dori tavsiya qilmaydi. Iltimos, savolingizni shifokoringizga bering — u sizga aniq yo'naltirish beradi.";
  }

  const guard = applyGuardrail(raw, {
    categories: resultMarkers.map((m) => m.category),
  });

  return {
    answer: guard.filteredContent,
    blocked: !guard.passed,
    reason: guard.blockedReason,
  };
}


// ============================================================
// Multi-turn chat + kasallik-gipoteza moslashtirish
// ============================================================

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface DiseaseHint {
  key: string;
  nameUz: string;
  nameRu: string;
  severity: string;
  score: number;
  matchedMarkers: string[];
  nextStepUz: string;
}

/**
 * Normadan chetga chiqqan (RED/YELLOW/GREY) markerlarni DiseaseEntry KB bilan
 * solishtiradi. Ball = mos kelgan markerlar soni * 10 + severity vazni.
 * Eng yuqori 4 ta gipoteza qaytariladi. Bu NAVIGATSION signal, tashxis emas.
 */
export async function matchDiseasesForMarkers(
  markers: MarkerView[]
): Promise<DiseaseHint[]> {
  const flagged = markers.filter(
    (m) => m.flag === "RED" || m.flag === "YELLOW" || m.flag === "GREY"
  );
  if (flagged.length === 0) return [];
  const flaggedCodes = new Set(flagged.map((m) => m.code.toUpperCase()));

  const diseases = await db.diseaseEntry.findMany({
    where: { isActive: true },
  });

  const severityWeight: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
  const hints: DiseaseHint[] = [];
  for (const d of diseases) {
    let related: string[] = [];
    try {
      related = JSON.parse(d.relatedMarkers) as string[];
    } catch {
      related = [];
    }
    const matched = related.filter((code) =>
      flaggedCodes.has(code.toUpperCase())
    );
    if (matched.length === 0) continue;
    hints.push({
      key: d.key,
      nameUz: d.nameUz,
      nameRu: d.nameRu,
      severity: d.severity,
      score: matched.length * 10 + (severityWeight[d.severity] ?? 1),
      matchedMarkers: matched,
      nextStepUz: d.nextStepUz,
    });
  }
  hints.sort((a, b) => b.score - a.score);
  return hints.slice(0, 4);
}
