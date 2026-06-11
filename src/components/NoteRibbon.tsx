import { memo, useEffect, useRef } from "react";
import { NOTES, type Fingering } from "../data/notes";

/**
 * 하단 음 선택 리본 — 가로 스크롤 + scroll-snap.
 * 온음 = 큰 흰 버튼(흰건반 느낌), 반음 = 사이 위쪽 작은 어두운 버튼(검은건반 느낌).
 * 반음은 showAccidentals일 때만 노출. 현재 음은 코발트 하이라이트 + 가운데 스냅.
 */
interface NoteRibbonProps {
  currentId: string;
  showAccidentals: boolean;
  notation: "korean" | "english" | "both";
  onSelect: (id: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

function labelOf(n: Fingering, notation: NoteRibbonProps["notation"]): string {
  if (notation === "english") return n.eng.split("/")[0];
  return n.kor.replace("·", "\n·");
}

function NoteRibbonInner({
  currentId,
  showAccidentals,
  notation,
  onSelect,
  onPrev,
  onNext,
}: NoteRibbonProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const naturals = NOTES.filter((n) => n.accidental === null);

  useEffect(() => {
    const el = scrollerRef.current?.querySelector<HTMLElement>(
      `[data-note-id="${currentId}"]`,
    );
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [currentId]);

  // 각 온음의 "다음 반음"(midi+1)을 찾아 흰건반 사이 위에 배치
  const sharpAfter = (n: Fingering): Fingering | undefined =>
    NOTES.find((s) => s.accidental === "sharp" && s.midi === n.midi + 1);

  return (
    <div className="flex items-stretch gap-1" role="group" aria-label="음 선택 리본">
      <button
        type="button"
        aria-label="이전 음"
        onClick={onPrev}
        className="shrink-0 w-9 rounded-xl bg-white shadow-card text-cobalt font-extrabold text-lg min-h-[44px]"
      >
        ‹
      </button>
      <div
        ref={scrollerRef}
        className="flex-1 overflow-x-auto scrollbar-none snap-x snap-mandatory"
      >
        <div className={`flex gap-1.5 px-2 ${showAccidentals ? "pt-9" : "pt-1"} pb-1.5`}>
          {naturals.map((n) => {
            const sharp = sharpAfter(n);
            const active = n.id === currentId;
            const sharpActive = sharp?.id === currentId;
            return (
              <div key={n.id} className="relative shrink-0 snap-center">
                <button
                  type="button"
                  data-note-id={n.id}
                  aria-label={`${n.kor} 선택`}
                  aria-pressed={active}
                  onClick={() => onSelect(n.id)}
                  className={`w-[52px] h-16 rounded-b-xl rounded-t-md border text-[13px] font-bold leading-tight transition-colors duration-150 ${
                    active
                      ? "bg-cobalt text-white border-cobalt shadow-lift"
                      : "bg-white text-ink border-holeline hover:border-cobalt"
                  } ${n.advanced ? "opacity-90" : ""}`}
                >
                  {labelOf(n, notation)}
                  {notation === "both" && (
                    <span className="block text-[9px] font-medium opacity-70">
                      {n.eng.split("/")[0]}
                    </span>
                  )}
                </button>
                {showAccidentals && sharp && (
                  <button
                    type="button"
                    data-note-id={sharp.id}
                    aria-label={`${sharp.kor} 선택`}
                    aria-pressed={sharpActive}
                    onClick={() => onSelect(sharp.id)}
                    className={`absolute -top-8 left-[34px] z-10 w-9 h-9 rounded-lg text-[10px] font-bold leading-none transition-colors duration-150 ${
                      sharpActive
                        ? "bg-cobalt text-white shadow-lift"
                        : "bg-righthand text-white hover:bg-ink"
                    }`}
                  >
                    {notation === "english"
                      ? sharp.eng.split("/")[0].replace(/\d/g, "")
                      : sharp.solfege}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <button
        type="button"
        aria-label="다음 음"
        onClick={onNext}
        className="shrink-0 w-9 rounded-xl bg-white shadow-card text-cobalt font-extrabold text-lg min-h-[44px]"
      >
        ›
      </button>
    </div>
  );
}

const NoteRibbon = memo(NoteRibbonInner);
export default NoteRibbon;
