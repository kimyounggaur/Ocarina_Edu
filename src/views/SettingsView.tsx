import { useState } from "react";
import { useAppStore, type Notation } from "../store/useAppStore";
import DevGallery from "../components/DevGallery";

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-3 py-3 min-h-[44px] cursor-pointer">
      <span>
        <span className="font-semibold">{label}</span>
        {description && (
          <span className="block text-sm text-subtext">{description}</span>
        )}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-7 rounded-full transition-colors duration-150 shrink-0 ${
          checked ? "bg-cobalt" : "bg-holeline"
        }`}
      >
        <span
          aria-hidden
          className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform duration-150 ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </label>
  );
}

const NOTATIONS: { id: Notation; label: string }[] = [
  { id: "korean", label: "한글 (도·레·미)" },
  { id: "english", label: "영문 (C5·D5)" },
  { id: "both", label: "병행 표기" },
];

export default function SettingsView() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetProgress = useAppStore((s) => s.resetProgress);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showGallery, setShowGallery] = useState(false);

  return (
    <section aria-label="설정">
      <h1 className="text-2xl font-extrabold mt-2 mb-4">⚙️ 설정</h1>

      <div className="bg-white rounded-card shadow-card p-4 mb-4">
        <h2 className="font-extrabold mb-2">계이름 표기</h2>
        <div
          role="radiogroup"
          aria-label="계이름 표기 방식"
          className="grid grid-cols-3 gap-2"
        >
          {NOTATIONS.map((n) => {
            const active = settings.notation === n.id;
            return (
              <button
                key={n.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => updateSettings({ notation: n.id })}
                className={`px-2 py-3 rounded-xl text-sm font-semibold border transition-colors duration-150 min-h-[44px] ${
                  active
                    ? "bg-cobalt text-white border-cobalt"
                    : "bg-white text-ink border-holeline hover:border-cobalt"
                }`}
              >
                {n.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-card shadow-card px-4 py-1 mb-4 divide-y divide-bisque">
        <Toggle
          label="음 자동 재생"
          description="음을 선택하면 바로 소리를 들려줘요"
          checked={settings.autoPlay}
          onChange={(v) => updateSettings({ autoPlay: v })}
        />
        <Toggle
          label="비브라토"
          description="오카리나 특유의 떨림을 소리에 더해요"
          checked={settings.vibrato}
          onChange={(v) => updateSettings({ vibrato: v })}
        />
        <Toggle
          label="반음(♯/♭) 표시"
          description="운지표와 연습에 반음을 노출해요"
          checked={settings.showAccidentals}
          onChange={(v) => updateSettings({ showAccidentals: v })}
        />
        <Toggle
          label="레슨 잠금 해제"
          description="순서와 상관없이 모든 레슨을 열어요"
          checked={settings.unlockAllLessons}
          onChange={(v) => updateSettings({ unlockAllLessons: v })}
        />
      </div>

      <div className="bg-white rounded-card shadow-card p-4 mb-4">
        <h2 className="font-extrabold mb-1">진행도 초기화</h2>
        <p className="text-sm text-subtext mb-3">
          레슨 진행도·연습 기록·설정이 모두 지워집니다.
        </p>
        {confirmReset ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
              className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold min-h-[44px]"
            >
              정말 초기화
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="flex-1 py-3 rounded-xl bg-bisque text-ink font-bold min-h-[44px]"
            >
              취소
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full py-3 rounded-xl border border-red-300 text-red-600 font-bold min-h-[44px]"
          >
            진행도 초기화…
          </button>
        )}
      </div>

      <div className="bg-white rounded-card shadow-card px-4 py-1 mb-4">
        <Toggle
          label="개발자 모드"
          description="운지·소리 검증 데모 화면을 보여줘요"
          checked={settings.devMode}
          onChange={(v) => {
            updateSettings({ devMode: v });
            if (!v) setShowGallery(false);
          }}
        />
      </div>

      {settings.devMode && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowGallery((v) => !v)}
            className="w-full py-3 rounded-xl bg-cobalt text-white font-bold min-h-[44px]"
          >
            🔬 개발자: 운지 그림 전체 보기 {showGallery ? "접기" : "펼치기"}
          </button>
          {showGallery && <DevGallery />}
        </div>
      )}

      <p className="text-center text-xs text-subtext mt-6 mb-2">
        오카리나 운지 마스터 v1.0 · 12공 알토C · 표준 한국식 운지표 기준
      </p>
    </section>
  );
}
