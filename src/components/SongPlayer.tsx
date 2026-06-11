import { useCallback, useEffect, useRef, useState } from "react";
import type { Song } from "../data/songs";
import { NOTE_MAP } from "../data/notes";
import { playNote, stopSequence } from "../audio/synth";
import FingeringView from "./ocarina/FingeringView";

/**
 * 동요 따라 연주 플레이어.
 * 듣기 모드 = 앱이 소리를 냄 / 연주 모드 = 무음, 운지만 슬라이드(사용자가 직접 붊).
 */
const SPEEDS = [0.5, 0.75, 1] as const;

export default function SongPlayer({
  song,
  onComplete,
}: {
  song: Song;
  onComplete?: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState<"listen" | "perform">("listen");
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const runRef = useRef(0);

  const stop = useCallback(() => {
    runRef.current++;
    stopSequence();
    setPlaying(false);
  }, []);

  useEffect(() => () => stop(), [stop]);
  // 곡이 바뀌면 처음부터
  useEffect(() => {
    stop();
    setIdx(0);
    setDone(false);
  }, [song.id, stop]);

  const run = useCallback(
    async (from: number, curMode: typeof mode, curSpeed: number) => {
      const token = ++runRef.current;
      setPlaying(true);
      setDone(false);
      const beatSec = 60 / (song.tempo * curSpeed);
      for (let i = from; i < song.notes.length; i++) {
        if (runRef.current !== token) return;
        setIdx(i);
        const [noteId, beats] = song.notes[i];
        if (curMode === "listen") {
          const n = NOTE_MAP[noteId];
          if (n) playNote(n.midi, Math.max(beats * beatSec * 0.92, 0.18));
        }
        await new Promise((r) => setTimeout(r, beats * beatSec * 1000));
      }
      if (runRef.current === token) {
        setPlaying(false);
        setDone(true);
        onComplete?.();
      }
    },
    [song, onComplete],
  );

  const toggle = () => {
    if (playing) stop();
    else void run(done ? 0 : idx, mode, speed);
  };

  const [curId] = song.notes[Math.min(idx, song.notes.length - 1)];
  const cur = NOTE_MAP[curId];
  const prev = idx > 0 ? NOTE_MAP[song.notes[idx - 1][0]] : null;
  const next =
    idx < song.notes.length - 1 ? NOTE_MAP[song.notes[idx + 1][0]] : null;
  const progress = ((done ? song.notes.length : idx) / song.notes.length) * 100;

  return (
    <div className="bg-white rounded-card shadow-card p-3">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-extrabold">🎵 {song.title}</h3>
        <div className="flex rounded-lg bg-bisque p-0.5" role="group" aria-label="모드">
          {(
            [
              ["listen", "듣기"],
              ["perform", "연주"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                stop();
                setMode(m);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-bold min-h-[32px] ${
                mode === m ? "bg-cobalt text-white" : "text-subtext"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-[11px] text-subtext mb-2">
        {mode === "listen"
          ? "앱이 소리를 들려줘요 — 운지를 눈으로 따라가세요"
          : "앱은 무음 — 운지를 보며 직접 불어 보세요"}
      </p>

      {/* 진행 바 */}
      <div
        className="h-2 rounded-full bg-bisque overflow-hidden mb-2"
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-cobalt transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-3xl font-extrabold leading-none mb-1">
            {cur?.kor}
            <span className="ml-1.5 text-sm text-subtext font-bold">
              {cur?.eng.split("/")[0]}
            </span>
          </p>
          <FingeringView note={cur} prevNote={prev} hideBack />
        </div>
        <div className="w-20 shrink-0 text-center bg-bisque rounded-xl p-2">
          <p className="text-[10px] font-bold text-subtext mb-1">다음 음</p>
          <p className="text-lg font-extrabold leading-tight">
            {next ? next.kor : done ? "—" : "끝"}
          </p>
          <p className="text-[10px] text-subtext">
            {next ? next.eng.split("/")[0] : ""}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-2">
        <button
          type="button"
          aria-label={playing ? "일시정지" : "재생"}
          onClick={toggle}
          className="w-12 h-12 rounded-full bg-cobalt text-white text-xl shadow-card active:scale-95 transition-transform duration-150"
        >
          {playing ? "⏸" : "▶"}
        </button>
        <button
          type="button"
          onClick={() => {
            stop();
            setIdx(0);
            setDone(false);
          }}
          className="px-3 py-2.5 rounded-xl bg-bisque text-xs font-bold min-h-[44px]"
        >
          ⏮ 처음
        </button>
        <div className="flex rounded-lg bg-bisque p-0.5 ml-auto" role="group" aria-label="속도">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={speed === s}
              onClick={() => {
                const wasPlaying = playing;
                stop();
                setSpeed(s);
                if (wasPlaying) void run(idx, mode, s);
              }}
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold min-h-[32px] ${
                speed === s ? "bg-white shadow-card text-cobalt" : "text-subtext"
              }`}
            >
              {s * 100}%
            </button>
          ))}
        </div>
      </div>

      {done && (
        <p className="mt-2 text-center text-success font-extrabold animate-popIn">
          🎉 완주! 잘했어요!
        </p>
      )}
    </div>
  );
}
