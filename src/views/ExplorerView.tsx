import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import {
  NOTES,
  NOTE_MAP,
  findNoteByClosedSet,
  nearestNote,
} from "../data/notes";
import { ALL_HOLE_IDS, HOLE_MAP, type HoleId } from "../data/holes";
import { useAudio } from "../audio/useAudio";
import FingeringView from "../components/ocarina/FingeringView";
import StaffNotation from "../components/StaffNotation";
import NoteRibbon from "../components/NoteRibbon";
import BreathGauge from "../components/BreathGauge";
import Onboarding from "../components/Onboarding";

function PillToggle({
  on,
  onChange,
  children,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`px-3 py-2 rounded-full text-[13px] font-bold border transition-colors duration-150 min-h-[40px] ${
        on
          ? "bg-cobalt text-white border-cobalt"
          : "bg-white text-ink border-holeline"
      }`}
    >
      {children}
    </button>
  );
}

export default function ExplorerView() {
  const { currentNoteId, prevNoteId, selectNote, settings } = useAppStore();
  const { playNoteId } = useAudio();

  const note = NOTE_MAP[currentNoteId] ?? NOTE_MAP["do"];
  const prevNote = prevNoteId ? NOTE_MAP[prevNoteId] : null;

  const visible = useMemo(
    () =>
      settings.showAccidentals
        ? NOTES
        : NOTES.filter((n) => n.accidental === null),
    [settings.showAccidentals],
  );

  // 반음 숨김 상태에서 현재 음이 반음이면 기준음으로 복귀
  useEffect(() => {
    if (note.accidental && !settings.showAccidentals) selectNote("do");
  }, [note, settings.showAccidentals, selectNote]);

  const [playingPulse, setPlayingPulse] = useState(false);
  const play = useCallback(() => {
    playNoteId(note.id);
    setPlayingPulse(true);
    window.setTimeout(() => setPlayingPulse(false), 450);
  }, [note.id, playNoteId]);

  const handleSelect = useCallback(
    (id: string) => {
      if (id === currentNoteId) return;
      selectNote(id);
      if (settings.autoPlay) playNoteId(id);
    },
    [currentNoteId, selectNote, settings.autoPlay, playNoteId],
  );

  const idx = visible.findIndex((n) => n.id === note.id);
  const goPrev = useCallback(() => {
    if (idx > 0) handleSelect(visible[idx - 1].id);
  }, [idx, visible, handleSelect]);
  const goNext = useCallback(() => {
    if (idx >= 0 && idx < visible.length - 1) handleSelect(visible[idx + 1].id);
  }, [idx, visible, handleSelect]);

  // 탐구 모드
  const [explore, setExplore] = useState(false);
  const [expClosed, setExpClosed] = useState<HoleId[]>(note.closed);
  const enterExplore = (on: boolean) => {
    setExplore(on);
    if (on) setExpClosed(note.closed);
  };
  const toggleHole = useCallback(
    (id: HoleId) => {
      setExpClosed((prev) => {
        const next = prev.includes(id)
          ? prev.filter((h) => h !== id)
          : [...prev, id];
        const match = findNoteByClosedSet(next);
        if (match) playNoteId(match.id);
        return next;
      });
    },
    [playNoteId],
  );
  const exploreResult = useMemo(() => {
    if (!explore) return null;
    const match = findNoteByClosedSet(expClosed);
    return { match, near: match ? null : nearestNote(expClosed) };
  }, [explore, expClosed]);

  // 손 가이드
  const [showHand, setShowHand] = useState(false);

  // 키보드 ← →
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (explore) return;
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [explore, goPrev, goNext]);

  // 운지 카드 좌우 스와이프
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    touchRef.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start || explore) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 2) {
      if (dx > 0) goPrev();
      else goNext();
    }
  };

  const nameMain =
    settings.notation === "english" ? note.eng.split("/")[0] : note.kor;
  const nameSub =
    settings.notation === "korean"
      ? note.eng.split("/")[0]
      : settings.notation === "english"
        ? note.kor
        : note.eng.split("/")[0];

  const diffLabel = (ids: HoleId[]) => {
    const names = ids.slice(0, 3).map((h) => `${HOLE_MAP[h].korName}(${h})`);
    const extra = ids.length > 3 ? ` 외 ${ids.length - 3}개` : "";
    return names.join("·") + extra;
  };

  return (
    <section aria-label="운지표" className="animate-fadeUp">
      <Onboarding />

      {/* 데스크톱(lg)에선 좌: 운지 / 우: 상단바+악보+리본 2단 */}
      <div className="lg:grid lg:grid-cols-[7fr_6fr] lg:gap-x-5 lg:items-start">

      {/* 상단 바: 현재 음 + 재생 + 입김 게이지 */}
      <div className="flex items-center gap-3 mt-1 mb-2 lg:col-start-2 lg:row-start-1 lg:min-w-0">
        <div className="flex-1 min-w-0">
          <p className="text-[34px] leading-tight font-extrabold truncate">
            {nameMain}
            <span className="ml-2 text-base font-bold text-subtext">
              {nameSub}
            </span>
          </p>
        </div>
        <BreathGauge breath={note.breath} />
        <button
          type="button"
          aria-label={`${note.kor} 소리 재생`}
          onClick={play}
          className={`w-14 h-14 rounded-full bg-cobalt text-white text-2xl shadow-lift transition-transform duration-150 ${
            playingPulse ? "scale-110" : "active:scale-95"
          }`}
        >
          ▶
        </button>
      </div>

      {/* 좌측 컬럼: 모드 토글 + 운지 카드 */}
      <div className="lg:col-start-1 lg:row-start-1 lg:row-span-3 lg:min-w-0">
      <div className="flex gap-2 mb-2">
        <PillToggle on={explore} onChange={enterExplore}>
          🔍 탐구 모드
        </PillToggle>
        <PillToggle on={showHand} onChange={setShowHand}>
          ✋ 손 위치 보기
        </PillToggle>
      </div>

      {/* 운지 카드 */}
      <div
        className="bg-white rounded-card shadow-card p-3 mb-2 touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {explore ? (
          <FingeringView
            closed={expClosed}
            interactive
            onToggleHole={toggleHole}
            showFingerLabels
            showHandGuide={showHand}
          />
        ) : (
          <FingeringView
            note={note}
            prevNote={prevNote}
            showHandGuide={showHand}
          />
        )}

        {explore ? (
          <div
            aria-live="polite"
            className={`mt-2 rounded-xl px-3 py-2.5 text-[14px] font-bold ${
              exploreResult?.match
                ? "bg-success/10 text-success"
                : "bg-bisque text-subtext"
            }`}
          >
            {exploreResult?.match ? (
              <>지금 운지는 ★{exploreResult.match.kor}★!</>
            ) : exploreResult?.near ? (
              <>
                등록되지 않은 운지예요. 가장 가까운 음:{" "}
                {exploreResult.near.note.kor} (
                {diffLabel(exploreResult.near.diff)} 구멍이 달라요)
              </>
            ) : null}
            <button
              type="button"
              onClick={() =>
                setExpClosed(expClosed.length > 0 ? [] : [...ALL_HOLE_IDS])
              }
              className="ml-2 px-2.5 py-1 rounded-lg bg-white text-cobalt text-xs font-bold border border-cobalt/30"
            >
              {expClosed.length > 0 ? "전부 열기" : "전부 막기"}
            </button>
          </div>
        ) : (
          <p className="mt-2 text-[13px] text-subtext leading-snug line-clamp-2">
            💡 {note.tip}
          </p>
        )}
      </div>
      </div>{/* /좌측 컬럼 */}

      {/* 악보 카드 */}
      <div className="bg-white rounded-card shadow-card px-3 py-2 mb-2 flex items-center lg:col-start-2 lg:row-start-2 lg:min-w-0">
        <StaffNotation note={note} className="w-full max-w-[300px] h-auto mx-auto" />
        <div className="flex flex-col gap-1 shrink-0">
          {note.cross && (
            <span className="text-[11px] font-bold text-cobalt bg-cobalt-soft rounded-md px-2 py-1">
              교차운지
            </span>
          )}
          {note.advanced && (
            <span className="text-[11px] font-bold text-star bg-star/15 rounded-md px-2 py-1">
              고급
            </span>
          )}
        </div>
      </div>

      {/* 음 선택 리본 */}
      <div className="lg:col-start-2 lg:row-start-3 lg:min-w-0">
        <NoteRibbon
          currentId={note.id}
          showAccidentals={settings.showAccidentals}
          notation={settings.notation}
          onSelect={handleSelect}
          onPrev={goPrev}
          onNext={goNext}
        />
      </div>

      </div>{/* /2단 그리드 */}
    </section>
  );
}
