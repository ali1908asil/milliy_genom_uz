// View mappers — DB rows → safe API view shapes
import type {
  HealthResultView,
  MarkerView,
  InterpretationView,
  Category,
  Flag,
  ResultSource,
  ResultStatus,
} from "@/lib/types";

interface MarkerRow {
  id: string;
  code: string;
  nameUz: string;
  value: number;
  unit: string;
  refLow: number | null;
  refHigh: number | null;
  category: string;
  flag: string;
}

interface InterpretationRow {
  summaryUz: string;
  nextStepUz: string;
  aiModel: string;
  guardrailPassed: boolean;
  needsDoctorReview: boolean;
  createdAt: Date;
}

interface HealthResultRow {
  id: string;
  source: string;
  status: string;
  takenAt: Date | null;
  createdAt: Date;
  markers: MarkerRow[];
  interpretation: InterpretationRow | null;
}

function formatRefRange(low: number | null, high: number | null): string {
  if (low == null && high == null) return "Norma belgilanmagan";
  if (low != null && high != null) return `${low} – ${high}`;
  if (low != null) return `≥ ${low}`;
  return `≤ ${high}`;
}

export function mapMarker(m: MarkerRow): MarkerView {
  return {
    id: m.id,
    code: m.code,
    nameUz: m.nameUz,
    value: m.value,
    unit: m.unit,
    refLow: m.refLow,
    refHigh: m.refHigh,
    category: m.category as Category,
    flag: m.flag as Flag,
    refRangeLabel: formatRefRange(m.refLow, m.refHigh),
  };
}

export function mapResult(r: HealthResultRow): HealthResultView {
  return {
    id: r.id,
    source: r.source as ResultSource,
    status: r.status as ResultStatus,
    takenAt: r.takenAt ? r.takenAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
    markers: r.markers.map(mapMarker),
    interpretation: r.interpretation
      ? {
          summaryUz: r.interpretation.summaryUz,
          nextStepUz: r.interpretation.nextStepUz,
          aiModel: r.interpretation.aiModel,
          guardrailPassed: r.interpretation.guardrailPassed,
          needsDoctorReview: r.interpretation.needsDoctorReview,
          createdAt: r.interpretation.createdAt.toISOString(),
        }
      : null,
  };
}
