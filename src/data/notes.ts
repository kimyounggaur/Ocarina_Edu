import type { HoleId } from "./holes";
import rawFingerings from "./fingerings.json";

export interface Fingering {
  id: string;
  kor: string;
  solfege: string;
  eng: string;
  midi: number;
  accidental: "sharp" | null;
  breath: 1 | 2 | 3 | 4 | 5;
  closed: HoleId[];
  half?: HoleId[];
  cross?: boolean;
  advanced?: boolean;
  tip: string;
}

export const FINGERING_DATA = rawFingerings as {
  instrument: string;
  convention: string;
  notes: Fingering[];
};

/** 운지 데이터 SSOT — midi 오름차순 (낮은 라 A4 → 높은 미 E6) */
export const NOTES: Fingering[] = FINGERING_DATA.notes;

export const NOTE_MAP: Record<string, Fingering> = Object.fromEntries(
  NOTES.map((n) => [n.id, n]),
);

export function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** accidental이 null인 온음 id 배열, midi 오름차순 */
export const NATURAL_NOTE_IDS: string[] = NOTES.filter(
  (n) => n.accidental === null,
).map((n) => n.id);

function sameSet(a: readonly HoleId[], b: readonly HoleId[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((id) => setB.has(id));
}

/**
 * closed 집합이 정확히 일치하는 음을 역검색 (순서 무관 비교).
 * 반홀(half)이 있는 음은 탐구 모드의 토글로 만들 수 없으므로 제외. 없으면 null.
 */
export function findNoteByClosedSet(closed: HoleId[]): Fingering | null {
  return (
    NOTES.find(
      (n) => (!n.half || n.half.length === 0) && sameSet(n.closed, closed),
    ) ?? null
  );
}

export interface NearestNoteResult {
  note: Fingering;
  /** 현재 조합과 그 음의 closed가 서로 다른 구멍 목록(대칭차집합) */
  diff: HoleId[];
}

/** 일치하는 음이 없을 때, 대칭차집합 크기가 가장 작은 음과 차이 나는 구멍 목록 */
export function nearestNote(closed: HoleId[]): NearestNoteResult {
  const current = new Set(closed);
  let best: NearestNoteResult | null = null;
  for (const n of NOTES) {
    if (n.half && n.half.length > 0) continue;
    const target = new Set(n.closed);
    const diff: HoleId[] = [];
    for (const id of current) if (!target.has(id)) diff.push(id);
    for (const id of target) if (!current.has(id)) diff.push(id);
    if (!best || diff.length < best.diff.length) best = { note: n, diff };
  }
  return best as NearestNoteResult;
}

/** 두 운지 사이에 상태가 달라진 구멍(closed/half 모두 고려한 대칭차집합) */
export function changedHoles(
  prev: Fingering | null | undefined,
  next: Fingering,
): HoleId[] {
  if (!prev) return [];
  const state = (n: Fingering, id: HoleId): "closed" | "half" | "open" => {
    if (n.half?.includes(id)) return "half";
    if (n.closed.includes(id)) return "closed";
    return "open";
  };
  const ids = new Set<HoleId>([
    ...prev.closed,
    ...(prev.half ?? []),
    ...next.closed,
    ...(next.half ?? []),
  ]);
  const changed: HoleId[] = [];
  for (const id of ids) if (state(prev, id) !== state(next, id)) changed.push(id);
  return changed;
}
