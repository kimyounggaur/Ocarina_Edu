import { NOTES, NOTE_MAP, type Fingering } from "../../data/notes";

/** 출제 범위 */
export type PracticeScope = "learned" | "natural" | "all";

export const SCOPE_LABELS: Record<PracticeScope, string> = {
  learned: "배운 데까지",
  natural: "온음 전체",
  all: "반음 포함 전체",
};

/** 레슨에서 배우는 음 매핑 — "배운 데까지" 풀 계산용 */
const LESSON_NOTES: Record<string, string[]> = {
  L3: ["si"],
  L4: ["mi", "re", "do"],
  L5: ["fa", "sol", "la", "si"],
  L6: ["lowSi", "lowLa"],
  L7: ["highDo", "highRe"],
  L8: ["faSharp", "lowLaSharp"],
};

const NATURALS = NOTES.filter((n) => n.accidental === null);

/** 출제 풀 — 최소 4음을 보장(4지선다), 부족하면 기본 음(도레미솔)으로 채움 */
export function buildPool(
  scope: PracticeScope,
  completedLessons: string[],
): Fingering[] {
  let ids: string[];
  if (scope === "natural") {
    ids = NATURALS.map((n) => n.id);
  } else if (scope === "all") {
    ids = NOTES.map((n) => n.id);
  } else {
    const learned = new Set<string>();
    for (const lid of completedLessons) {
      for (const nid of LESSON_NOTES[lid] ?? []) learned.add(nid);
    }
    ids = NOTES.filter((n) => learned.has(n.id)).map((n) => n.id);
  }
  const fill = ["do", "re", "mi", "sol"];
  for (const f of fill) {
    if (ids.length >= 4) break;
    if (!ids.includes(f)) ids.push(f);
  }
  return ids.map((id) => NOTE_MAP[id]).sort((a, b) => a.midi - b.midi);
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 직전 문제와 같은 음은 피해서 무작위 출제 */
export function pickTarget(pool: Fingering[], prevId?: string): Fingering {
  const candidates = pool.filter((n) => n.id !== prevId);
  const from = candidates.length > 0 ? candidates : pool;
  return from[Math.floor(Math.random() * from.length)];
}

/**
 * 4지선다 보기 — 정답 + 인접 음 3개(midi 거리순, ±3 우선).
 * 같은 출제 범위 안에서 고르고, 부족하면 거리 순으로 넓힌다.
 */
export function buildChoices(
  target: Fingering,
  pool: Fingering[],
): Fingering[] {
  const scopePool = pool.length >= 4 ? pool : NATURALS;
  const candidates = scopePool
    .filter((n) => n.id !== target.id)
    .sort(
      (a, b) =>
        Math.abs(a.midi - target.midi) - Math.abs(b.midi - target.midi) ||
        Math.random() - 0.5,
    );
  const near = candidates.slice(0, 3);
  return shuffle([target, ...near]);
}

/** 10문제 세트 결과 */
export interface SetResult {
  mode: string;
  total: number;
  correct: number;
  maxCombo: number;
  elapsedSec: number;
  wrongNoteIds: string[];
}
