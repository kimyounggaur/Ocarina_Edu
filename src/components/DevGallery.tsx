import { NATURAL_NOTE_IDS, NOTES, NOTE_MAP } from "../data/notes";
import OcarinaSvg from "./ocarina/OcarinaSvg";
import { useAudio } from "../audio/useAudio";
import { playCorrect, playWrong } from "../audio/synth";

/**
 * 🔬 개발자 검증용 데모 — 20개 음의 운지 그림 + 사운드 엔진 검증.
 * 출시 화면이 아니므로 한 파일로 격리한다.
 */
export default function DevGallery() {
  const { playNoteId, playSeq, stop, isPlaying } = useAudio();
  const scaleIds = NATURAL_NOTE_IDS.filter((id) =>
    ["do", "re", "mi", "fa", "sol", "la", "si", "highDo"].includes(id),
  );

  return (
    <section aria-label="개발자: 운지 그림 전체 보기" className="mt-4">
      <h2 className="font-extrabold text-lg mb-3">🔊 사운드 검증</h2>
      <div className="bg-white rounded-card shadow-card p-3 mb-4">
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {NOTES.map((n) => (
            <button
              key={n.id}
              type="button"
              aria-label={`${n.kor} 소리 재생`}
              onClick={() => playNoteId(n.id)}
              className="py-2.5 rounded-lg bg-bisque text-xs font-bold hover:bg-cobalt-soft active:scale-95 transition-transform duration-150 min-h-[44px]"
            >
              {n.kor}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              isPlaying
                ? stop()
                : playSeq(
                    scaleIds.map((noteId) => ({ noteId, beats: 1 })),
                    110,
                  )
            }
            className="flex-1 py-2.5 rounded-lg bg-cobalt text-white text-sm font-bold min-h-[44px]"
          >
            {isPlaying ? "■ 중지" : "▶ 도레미파솔라시 높은도 연속 재생"}
          </button>
          <button
            type="button"
            onClick={playCorrect}
            className="px-4 rounded-lg bg-success/10 text-success text-sm font-bold min-h-[44px]"
          >
            정답음
          </button>
          <button
            type="button"
            onClick={playWrong}
            className="px-4 rounded-lg bg-red-100 text-red-600 text-sm font-bold min-h-[44px]"
          >
            오답음
          </button>
        </div>
        <p className="text-[11px] text-subtext mt-2">
          기준: 낮은 라(A4)=440Hz 평균율 · 비브라토는 설정 토글 연동 ·{" "}
          {NOTE_MAP["do"].eng}=523.25Hz
        </p>
      </div>

      <h2 className="font-extrabold text-lg mb-3">🔬 운지 그림 전체 보기 (20음)</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {NOTES.map((n) => (
          <div
            key={n.id}
            className="bg-white rounded-card shadow-card p-3 animate-fadeUp"
          >
            <div className="flex items-baseline gap-1.5 mb-1 flex-wrap">
              <span className="font-extrabold">{n.kor}</span>
              <span className="text-xs text-subtext">{n.eng}</span>
              {n.cross && (
                <span className="text-[10px] font-bold text-cobalt bg-cobalt-soft rounded px-1">
                  교차
                </span>
              )}
              {n.advanced && (
                <span className="text-[10px] font-bold text-star bg-star/15 rounded px-1">
                  고급
                </span>
              )}
            </div>
            <OcarinaSvg
              side="front"
              closed={n.closed}
              half={n.half}
              className="w-full h-auto"
            />
            <OcarinaSvg
              side="back"
              closed={n.closed}
              half={n.half}
              className="w-full h-auto mt-1"
            />
            <p className="text-[11px] text-subtext mt-1">
              입김 {n.breath} · 막는 구멍 {n.closed.length}개
              {n.half?.length ? ` · 반홀 ${n.half.join(",")}` : ""}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
