import { useCallback, useEffect, useRef, useState } from "react";
import { NOTE_MAP } from "../data/notes";
import {
  playNote,
  playSequence,
  stopSequence,
  type SequenceItem,
} from "./synth";

/** noteId 기반 재생 훅. 시퀀스 재생 상태(isPlaying)를 함께 제공한다. */
export function useAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      stopSequence();
    };
  }, []);

  const playNoteId = useCallback((noteId: string, durationSec = 1.1) => {
    const note = NOTE_MAP[noteId];
    if (note) playNote(note.midi, durationSec);
  }, []);

  const playSeq = useCallback(
    async (
      items: { noteId: string; beats: number }[],
      bpm: number,
      onStep?: (i: number) => void,
    ) => {
      const seq: SequenceItem[] = items
        .filter((it) => NOTE_MAP[it.noteId])
        .map((it) => ({ midi: NOTE_MAP[it.noteId].midi, beats: it.beats }));
      setIsPlaying(true);
      try {
        await playSequence(seq, bpm, onStep);
      } finally {
        if (aliveRef.current) setIsPlaying(false);
      }
    },
    [],
  );

  const stop = useCallback(() => {
    stopSequence();
    setIsPlaying(false);
  }, []);

  return { playNoteId, playSeq, stop, isPlaying };
}
