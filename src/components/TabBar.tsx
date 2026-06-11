import { useAppStore, type TabId } from "../store/useAppStore";

const TABS: { id: TabId; emoji: string; label: string }[] = [
  { id: "chart", emoji: "🎵", label: "운지표" },
  { id: "learn", emoji: "📚", label: "배우기" },
  { id: "practice", emoji: "🎮", label: "연습" },
  { id: "settings", emoji: "⚙️", label: "설정" },
];

export default function TabBar() {
  const tab = useAppStore((s) => s.tab);
  const setTab = useAppStore((s) => s.setTab);

  return (
    <nav
      aria-label="주요 탭"
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-holeline/40 pb-safe"
    >
      <div className="mx-auto max-w-3xl grid grid-cols-4">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-label={`${t.label} 탭`}
              aria-current={active ? "page" : undefined}
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-0.5 py-2 min-h-[56px] transition-colors duration-150 ${
                active ? "text-cobalt" : "text-subtext hover:text-ink"
              }`}
            >
              <span aria-hidden className="text-xl leading-none">
                {t.emoji}
              </span>
              <span
                className={`text-[11px] leading-tight ${active ? "font-extrabold" : "font-medium"}`}
              >
                {t.label}
              </span>
              <span
                aria-hidden
                className={`h-1 w-8 rounded-full transition-colors duration-150 ${
                  active ? "bg-cobalt" : "bg-transparent"
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
