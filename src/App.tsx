import { useEffect } from "react";
import TabBar from "./components/TabBar";
import ExplorerView from "./views/ExplorerView";
import LearnView from "./views/LearnView";
import PracticeView from "./views/PracticeView";
import SettingsView from "./views/SettingsView";
import { useAppStore } from "./store/useAppStore";
import { installAudioUnlock } from "./audio/synth";
import { DATA_VALID } from "./data/validate";

export default function App() {
  const tab = useAppStore((s) => s.tab);

  useEffect(() => {
    installAudioUnlock();
  }, []);

  return (
    <div className="min-h-dvh">
      {!DATA_VALID && (
        <div
          role="alert"
          className="bg-red-600 text-white text-sm font-bold text-center px-4 py-2"
        >
          ⚠ 운지 데이터 검증에 실패했어요 — 일부 운지가 잘못 표시될 수 있습니다.
          (개발자 콘솔 확인)
        </div>
      )}
      <main className="mx-auto max-w-3xl lg:max-w-5xl px-4 pt-3 pb-28">
        {tab === "chart" && <ExplorerView />}
        {tab === "learn" && <LearnView />}
        {tab === "practice" && <PracticeView />}
        {tab === "settings" && <SettingsView />}
      </main>
      <TabBar />
    </div>
  );
}
