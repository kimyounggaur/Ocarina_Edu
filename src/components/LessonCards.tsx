import { useEffect, useMemo, useRef, useState } from "react";
import type { LessonCard } from "../data/lessons";
import { NOTE_MAP } from "../data/notes";
import { ALL_HOLE_IDS, type HoleId } from "../data/holes";
import { playCorrect, playWrong, playNote } from "../audio/synth";
import FingeringView from "./ocarina/FingeringView";
import OcarinaSvg from "./ocarina/OcarinaSvg";
import SongPlayer from "./SongPlayer";
import { SONG_MAP } from "../data/songs";

export interface CardProps {
  onPass: () => void;
  passed: boolean;
}

export function ExplainCard({
  card,
}: {
  card: Extract<LessonCard, { kind: "explain" }>;
}) {
  return (
    <div className="text-center">
      {card.illust === "both" ? (
        <div className="my-3">
          <OcarinaSvg side="front" closed={[]} className="w-full h-auto" />
          <OcarinaSvg side="back" closed={[]} className="w-3/4 h-auto mx-auto mt-1" />
        </div>
      ) : (
        <div className="text-6xl my-5" aria-hidden>
          {card.illust ?? "🎼"}
        </div>
      )}
      <h3 className="text-lg font-extrabold mb-2">{card.title}</h3>
      <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink/90">
        {card.body}
      </p>
    </div>
  );
}

const PARTS = [
  { id: "mouth", name: "취구", desc: "입에 무는 곳", side: "front", x: 9, y: 84 },
  { id: "holes", name: "운지구멍", desc: "손가락으로 막는 구멍 10개", side: "front", x: 44, y: 26 },
  { id: "sub", name: "보조구멍", desc: "낮은 음을 위한 작은 구멍 2개", side: "front", x: 56, y: 38 },
  { id: "thumb", name: "엄지구멍", desc: "뒷면에서 엄지로 막는 구멍 2개", side: "back", x: 67, y: 39 },
  { id: "voicing", name: "노래구멍(에지)", desc: "소리가 나오는 곳 — 절대 막지 않아요!", side: "back", x: 75, y: 65 },
] as const;

export function PartsCard({ onPass, passed }: CardProps) {
  const [found, setFound] = useState<string[]>([]);
  const [bubble, setBubble] = useState<(typeof PARTS)[number] | null>(null);

  const tap = (p: (typeof PARTS)[number]) => {
    setBubble(p);
    setFound((f) => (f.includes(p.id) ? f : [...f, p.id]));
  };
  useEffect(() => {
    if (found.length >= PARTS.length && !passed) {
      playCorrect();
      onPass();
    }
  }, [found, passed, onPass]);

  const zone = (side: "front" | "back") =>
    PARTS.filter((p) => p.side === side).map((p) => (
      <button
        key={p.id}
        type="button"
        aria-label={`${p.name} 알아보기`}
        onClick={() => tap(p)}
        className={`absolute w-11 h-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed transition-colors duration-150 ${
          found.includes(p.id)
            ? "border-success bg-success/15"
            : "border-cobalt bg-cobalt/10 animate-pulse"
        }`}
        style={{ left: `${p.x}%`, top: `${p.y}%` }}
      >
        {found.includes(p.id) ? "✓" : "?"}
      </button>
    ));

  return (
    <div>
      <h3 className="text-lg font-extrabold text-center mb-1">
        부위를 눌러 이름을 알아보세요 ({found.length}/{PARTS.length})
      </h3>
      <div className="relative">
        <OcarinaSvg side="front" closed={[]} className="w-full h-auto" />
        {zone("front")}
      </div>
      <div className="relative w-4/5 mx-auto">
        <OcarinaSvg side="back" closed={[]} className="w-full h-auto" />
        {zone("back")}
      </div>
      <div
        aria-live="polite"
        className="mt-2 min-h-[52px] rounded-xl bg-bisque px-3 py-2.5"
      >
        {bubble ? (
          <p className="text-sm">
            <strong className="text-cobalt">{bubble.name}</strong> — {bubble.desc}
          </p>
        ) : (
          <p className="text-sm text-subtext">물음표를 눌러 보세요!</p>
        )}
      </div>
    </div>
  );
}

export function TryCard({
  card,
  onPass,
  passed,
}: CardProps & { card: Extract<LessonCard, { kind: "try" }> }) {
  const target = NOTE_MAP[card.targetNoteId];
  const seed = card.seedNoteId ? NOTE_MAP[card.seedNoteId] : null;
  const [closed, setClosed] = useState<HoleId[]>(seed?.closed ?? []);

  const hint = useMemo(() => {
    const a = new Set(seed?.closed ?? []);
    const b = new Set(target.closed);
    return ALL_HOLE_IDS.filter((h) => a.has(h) !== b.has(h));
  }, [seed, target]);

  const toggle = (id: HoleId) => {
    if (passed) return;
    setClosed((prev) => {
      const next = prev.includes(id)
        ? prev.filter((h) => h !== id)
        : [...prev, id];
      const tset = new Set(target.closed);
      if (next.length === tset.size && next.every((h) => tset.has(h))) {
        playNote(target.midi);
        playCorrect();
        onPass();
      }
      return next;
    });
  };

  return (
    <div>
      <h3 className="text-base font-extrabold text-center mb-2">
        {card.instruction}
      </h3>
      <FingeringView
        closed={passed ? target.closed : closed}
        interactive={!passed}
        onToggleHole={toggle}
        hintChanged={hint}
        hintKey={card.targetNoteId}
        showFingerLabels
      />
      <p
        aria-live="polite"
        className={`mt-2 text-center text-sm font-bold ${passed ? "text-success" : "text-subtext"}`}
      >
        {passed
          ? `정답! ${target.kor} 운지 완성 🎉`
          : "깜빡이는 구멍에 주목 — 구멍을 눌러 운지를 만들어 보세요"}
      </p>
    </div>
  );
}

export function BlowCard({
  card,
  onPass,
  passed,
}: CardProps & { card: Extract<LessonCard, { kind: "blow" }> }) {
  const note = NOTE_MAP[card.noteId];
  const [count, setCount] = useState(0);
  const [blowing, setBlowing] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const blow = () => {
    if (blowing || passed) return;
    setBlowing(true);
    playNote(note.midi, card.seconds);
    timer.current = window.setTimeout(() => {
      setBlowing(false);
      setCount((c) => {
        const n = c + 1;
        if (n >= card.reps) {
          playCorrect();
          onPass();
        }
        return n;
      });
    }, card.seconds * 1000);
  };

  return (
    <div className="text-center">
      <h3 className="text-base font-extrabold mb-2">{card.instruction}</h3>
      <FingeringView note={note} hideBack />
      <div className="flex justify-center gap-2 my-3" aria-label={`${count}/${card.reps}회 완료`}>
        {Array.from({ length: card.reps }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={`w-4 h-4 rounded-full ${i < count ? "bg-success" : "bg-holeline/50"}`}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={blow}
        disabled={blowing || passed}
        className={`px-6 py-3 rounded-xl font-extrabold text-white min-h-[48px] transition-transform duration-150 ${
          blowing ? "bg-star scale-105" : passed ? "bg-success" : "bg-cobalt active:scale-95"
        }`}
      >
        {passed
          ? "완료! 🎉"
          : blowing
            ? `후~ 불는 중 (${card.seconds}초)`
            : `▶ ${note.kor} ${card.seconds}초 듣고 따라 불기`}
      </button>
    </div>
  );
}

export function QuizCard({
  card,
  onPass,
  passed,
}: CardProps & { card: Extract<LessonCard, { kind: "quiz" }> }) {
  const [wrong, setWrong] = useState<number | null>(null);
  const [shake, setShake] = useState(false);

  const pick = (i: number) => {
    if (passed) return;
    if (i === card.answerIndex) {
      playCorrect();
      onPass();
    } else {
      setWrong(i);
      setShake(true);
      playWrong();
      window.setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className={shake ? "animate-cardShake" : undefined}>
      <h3 className="text-base font-extrabold text-center mb-4">
        ❓ {card.question}
      </h3>
      <div className="grid grid-cols-1 gap-2">
        {card.choices.map((c, i) => {
          const isAnswer = passed && i === card.answerIndex;
          const isWrong = wrong === i && !passed;
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              className={`py-3 px-4 rounded-xl border text-[15px] font-bold text-left min-h-[48px] transition-colors duration-150 ${
                isAnswer
                  ? "bg-success text-white border-success"
                  : isWrong
                    ? "bg-red-50 text-red-600 border-red-300"
                    : "bg-white border-holeline hover:border-cobalt"
              }`}
            >
              {isAnswer ? "✓ " : ""}
              {c}
            </button>
          );
        })}
      </div>
      {passed && (
        <p className="mt-3 text-center text-success font-extrabold animate-popIn">
          정답이에요! 🎉
        </p>
      )}
    </div>
  );
}

export function SongCard({
  card,
  onPass,
  passed,
}: CardProps & { card: Extract<LessonCard, { kind: "song" }> }) {
  const [songId, setSongId] = useState(card.songIds[0]);
  const song = SONG_MAP[songId];
  return (
    <div>
      <div className="flex gap-2 mb-2">
        {card.songIds.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={songId === id}
            onClick={() => setSongId(id)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold min-h-[44px] ${
              songId === id ? "bg-cobalt text-white" : "bg-white border border-holeline"
            }`}
          >
            {SONG_MAP[id].title}
          </button>
        ))}
      </div>
      <SongPlayer song={song} onComplete={passed ? undefined : onPass} />
      <p className="mt-2 text-center text-sm font-bold text-subtext">
        {passed ? "🏆 곡 완주! 레슨을 마칠 수 있어요" : "곡을 한 번 완주하면 레슨 완료!"}
      </p>
    </div>
  );
}
