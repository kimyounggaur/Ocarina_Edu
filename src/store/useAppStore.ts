import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { safeStorage } from "../utils/storage";

export type TabId = "chart" | "learn" | "practice" | "settings";
export type Notation = "korean" | "english" | "both";

export interface Settings {
  notation: Notation;
  autoPlay: boolean;
  vibrato: boolean;
  showAccidentals: boolean;
  unlockAllLessons: boolean;
  devMode: boolean;
}

export interface PracticeRecords {
  /** 모드별 최고 기록 (세트 모드: 최고 정확도 %, 타임어택: 최고 점수) */
  bestByMode: Record<string, number>;
  lastPracticeDate: string | null; // YYYY-MM-DD
  streakDays: number;
}

interface AppState {
  tab: TabId;
  setTab: (tab: TabId) => void;

  currentNoteId: string;
  prevNoteId: string | null;
  selectNote: (id: string) => void;

  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;

  onboardingSeen: boolean;
  setOnboardingSeen: () => void;

  completedLessons: string[];
  completeLesson: (lessonId: string) => void;
  lessonCardPos: Record<string, number>;
  setLessonCardPos: (lessonId: string, index: number) => void;

  records: PracticeRecords;
  reportPracticeResult: (mode: string, value: number) => void;

  resetProgress: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  notation: "korean",
  autoPlay: true,
  vibrato: true,
  showAccidentals: false,
  unlockAllLessons: false,
  devMode: false,
};

const DEFAULT_RECORDS: PracticeRecords = {
  bestByMode: {},
  lastPracticeDate: null,
  streakDays: 0,
};

function todayString(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function isYesterday(dateStr: string, today: string): boolean {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + 1);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}` === today;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      tab: "chart",
      setTab: (tab) => set({ tab }),

      currentNoteId: "do",
      prevNoteId: null,
      selectNote: (id) =>
        set((s) =>
          id === s.currentNoteId
            ? s
            : { prevNoteId: s.currentNoteId, currentNoteId: id },
        ),

      settings: DEFAULT_SETTINGS,
      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      onboardingSeen: false,
      setOnboardingSeen: () => set({ onboardingSeen: true }),

      completedLessons: [],
      completeLesson: (lessonId) =>
        set((s) => {
          if (s.completedLessons.includes(lessonId)) return s;
          const next: Partial<AppState> = {
            completedLessons: [...s.completedLessons, lessonId],
          };
          // L8(반음 첫걸음) 완료 시 운지표의 반음 표시 자동 개방
          if (lessonId === "L8") {
            next.settings = { ...s.settings, showAccidentals: true };
          }
          return next as AppState;
        }),
      lessonCardPos: {},
      setLessonCardPos: (lessonId, index) =>
        set((s) => ({
          lessonCardPos: { ...s.lessonCardPos, [lessonId]: index },
        })),

      records: DEFAULT_RECORDS,
      reportPracticeResult: (mode, value) =>
        set((s) => {
          const today = todayString();
          const last = s.records.lastPracticeDate;
          let streakDays = s.records.streakDays;
          if (last === today) {
            // 오늘 이미 연습함 — 스트릭 유지
          } else if (last && isYesterday(last, today)) {
            streakDays += 1;
          } else {
            streakDays = 1;
          }
          const prevBest = s.records.bestByMode[mode] ?? 0;
          return {
            records: {
              bestByMode: {
                ...s.records.bestByMode,
                [mode]: Math.max(prevBest, value),
              },
              lastPracticeDate: today,
              streakDays,
            },
          };
        }),

      resetProgress: () =>
        set({
          completedLessons: [],
          lessonCardPos: {},
          records: DEFAULT_RECORDS,
          onboardingSeen: false,
          settings: DEFAULT_SETTINGS,
          currentNoteId: "do",
          prevNoteId: null,
        }),
    }),
    {
      name: "ocarina-master-v1",
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({
        currentNoteId: s.currentNoteId,
        settings: s.settings,
        onboardingSeen: s.onboardingSeen,
        completedLessons: s.completedLessons,
        lessonCardPos: s.lessonCardPos,
        records: s.records,
      }),
    },
  ),
);
