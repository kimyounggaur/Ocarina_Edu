import { ALL_HOLE_IDS } from "./holes";
import { NOTES } from "./notes";

/**
 * 데이터 무결성 검사 — 앱 시작 시 1회 실행.
 * 실패 항목을 console.error로 출력하고 통과 여부를 반환한다.
 */
export function validateFingerings(): boolean {
  const errors: string[] = [];
  const validIds = new Set<string>(ALL_HOLE_IDS);

  for (const note of NOTES) {
    for (const id of note.closed) {
      if (!validIds.has(id)) {
        errors.push(`음 "${note.id}"(${note.kor})의 closed에 존재하지 않는 구멍 ID "${id}"`);
      }
    }
    for (const id of note.half ?? []) {
      if (!validIds.has(id)) {
        errors.push(`음 "${note.id}"(${note.kor})의 half에 존재하지 않는 구멍 ID "${id}"`);
      }
      if (note.closed.includes(id)) {
        errors.push(`음 "${note.id}"(${note.kor})에서 "${id}"가 closed와 half에 동시에 존재`);
      }
    }
    const dup = note.closed.filter((id, i) => note.closed.indexOf(id) !== i);
    if (dup.length > 0) {
      errors.push(`음 "${note.id}"(${note.kor})의 closed에 중복 ID: ${dup.join(", ")}`);
    }
  }

  const seen = new Set<number>();
  let prevMidi = -Infinity;
  for (const note of NOTES) {
    if (note.midi < 69 || note.midi > 88) {
      errors.push(`음 "${note.id}"의 midi ${note.midi}가 범위(69~88)를 벗어남`);
    }
    if (seen.has(note.midi)) {
      errors.push(`midi ${note.midi}가 중복됨 (음 "${note.id}")`);
    }
    if (note.midi <= prevMidi) {
      errors.push(`midi가 오름차순이 아님: "${note.id}" (${note.midi} ≤ ${prevMidi})`);
    }
    seen.add(note.midi);
    prevMidi = note.midi;
  }

  if (errors.length > 0) {
    for (const e of errors) console.error(`[운지 데이터 오류] ${e}`);
    return false;
  }
  console.info(
    `✅ 운지 데이터 검증 통과 — ${NOTES.length}개 음 (midi 69~88), 구멍 ID·중복·정렬 이상 없음`,
  );
  return true;
}

/** 앱 시작 시 1회 실행된 검증 결과 — 실패 시 App이 경고 배너를 띄운다 */
export const DATA_VALID = validateFingerings();
