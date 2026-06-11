import { useState } from "react";
import { useAppStore } from "../store/useAppStore";

/** 첫 방문 시 1회 — 운지표 보는 법 3장 온보딩 */
const SLIDES = [
  {
    title: "운지표 보는 법",
    body: "● 는 손가락으로 막기, ○ 는 열기예요.\n왼손은 핑크, 오른손은 차콜색이에요.",
    visual: (
      <div className="flex items-center justify-center gap-5 my-5" aria-hidden>
        <span className="flex flex-col items-center gap-1">
          <span className="w-10 h-10 rounded-full bg-lefthand" />
          <span className="text-xs font-bold text-lefthand">왼손 ● 막기</span>
        </span>
        <span className="flex flex-col items-center gap-1">
          <span className="w-10 h-10 rounded-full bg-righthand" />
          <span className="text-xs font-bold text-righthand">오른손 ● 막기</span>
        </span>
        <span className="flex flex-col items-center gap-1">
          <span className="w-10 h-10 rounded-full bg-white border-2 border-holeline" />
          <span className="text-xs font-bold text-subtext">○ 열기</span>
        </span>
      </div>
    ),
  },
  {
    title: "탭하면 소리가 나요",
    body: "아래 리본에서 음을 고르면 운지가 바뀌고\n소리도 함께 들려요. 움직인 손가락만 깜빡!",
    visual: (
      <div className="text-6xl my-5 text-center" aria-hidden>
        🎵👆🔊
      </div>
    ),
  },
  {
    title: "탐구 모드",
    body: "구멍을 직접 눌러 보세요.\n\"이 운지는 무슨 음일까?\"를 앱이 알려줘요.",
    visual: (
      <div className="text-6xl my-5 text-center" aria-hidden>
        🔍🎼✨
      </div>
    ),
  },
];

export default function Onboarding() {
  const seen = useAppStore((s) => s.onboardingSeen);
  const setSeen = useAppStore((s) => s.setOnboardingSeen);
  const [idx, setIdx] = useState(0);

  if (seen) return null;
  const slide = SLIDES[idx];
  const last = idx === SLIDES.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="시작 안내"
      className="fixed inset-0 z-50 bg-ink/55 flex items-center justify-center p-6"
    >
      <div className="bg-white rounded-card shadow-lift w-full max-w-sm p-6 animate-popIn">
        <h2 className="text-xl font-extrabold text-center">{slide.title}</h2>
        {slide.visual}
        <p className="text-center text-[15px] whitespace-pre-line text-ink/90">
          {slide.body}
        </p>
        <div className="flex justify-center gap-1.5 my-4" aria-hidden>
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className={`w-2 h-2 rounded-full ${i === idx ? "bg-cobalt" : "bg-holeline"}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={setSeen}
            className="px-4 py-3 rounded-xl text-subtext font-bold min-h-[44px]"
          >
            건너뛰기
          </button>
          <button
            type="button"
            onClick={() => (last ? setSeen() : setIdx(idx + 1))}
            className="flex-1 py-3 rounded-xl bg-cobalt text-white font-extrabold min-h-[44px]"
          >
            {last ? "시작하기!" : "다음"}
          </button>
        </div>
      </div>
    </div>
  );
}
