import { midiToFreq } from "../data/notes";
import { useAppStore } from "../store/useAppStore";

/**
 * 오카리나 음색 합성 엔진 — Web Audio API 직접 구현 (외부 라이브러리 금지).
 *
 * 음색 레시피(설계 고정값):
 *  · osc1: sine f, gain 1.0   — 기본음 (오카리나는 배음이 거의 없는 순음)
 *  · osc2: sine 2f, gain 0.06 — 옅은 2배음
 *  · osc3: triangle f, gain 0.10 — 부드러운 질감
 *  · breath: 화이트노이즈 → BandPass(2f, Q=1) → gain 0.012 — 숨소리
 *  · vibrato: LFO 5.2Hz, osc1·osc3 detune ±5 cent, 0.35초 후 서서히
 *  · ADSR: attack 0.025 / decay 0.08 / sustain 0.8 / release 0.25
 */

let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let unlocked = false;

function getCtx(): AudioContext {
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (!noiseBuffer) {
    const len = Math.floor(ac.sampleRate * 1.2);
    noiseBuffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

/** iOS 사파리 대응: 첫 사용자 제스처에서 resume + 무음 버퍼 1회 재생 */
export function installAudioUnlock(): void {
  if (typeof window === "undefined") return;
  const unlock = () => {
    const ac = getCtx();
    if (ac.state === "suspended") void ac.resume();
    if (!unlocked) {
      const buf = ac.createBuffer(1, 1, ac.sampleRate);
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.connect(ac.destination);
      src.start(0);
      unlocked = true;
    }
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
    window.removeEventListener("touchend", unlock);
  };
  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock);
  window.addEventListener("touchend", unlock, { passive: true });
}

interface Voice {
  master: GainNode;
  nodes: { disconnect(): void }[];
  sources: (OscillatorNode | AudioBufferSourceNode)[];
  endTime: number;
}

let currentVoice: Voice | null = null;

function releaseVoice(voice: Voice, when: number, fast = false): void {
  const ac = getCtx();
  const t = Math.max(when, ac.currentTime);
  const rel = fast ? 0.06 : 0.25;
  voice.master.gain.cancelScheduledValues(t);
  voice.master.gain.setTargetAtTime(0.0001, t, rel / 4);
  const stopAt = t + rel + 0.1;
  for (const s of voice.sources) {
    try {
      s.stop(stopAt);
    } catch {
      /* 이미 stop된 소스 */
    }
  }
}

/** 음 하나 재생. 같은 음 연타 시 이전 노트는 release 곡선으로 정리(클릭 노이즈 금지) */
export function playNote(midi: number, durationSec = 1.1): void {
  const ac = getCtx();
  if (ac.state === "suspended") void ac.resume();
  const vibratoOn = useAppStore.getState().settings.vibrato;

  if (currentVoice) releaseVoice(currentVoice, ac.currentTime, true);

  const f = midiToFreq(midi);
  const t0 = ac.currentTime + 0.01;
  const tEnd = t0 + durationSec;

  const master = ac.createGain();
  master.gain.value = 0;
  // ADSR
  const peak = 0.32; // 전체 볼륨 스케일
  master.gain.setValueAtTime(0, t0);
  master.gain.linearRampToValueAtTime(peak, t0 + 0.025);
  master.gain.linearRampToValueAtTime(peak * 0.8, t0 + 0.025 + 0.08);
  master.gain.setValueAtTime(peak * 0.8, Math.max(tEnd - 0.25, t0 + 0.105));
  master.gain.linearRampToValueAtTime(0.0001, tEnd);
  master.connect(ac.destination);

  const nodes: { disconnect(): void }[] = [master];
  const sources: (OscillatorNode | AudioBufferSourceNode)[] = [];

  const mkOsc = (
    type: OscillatorType,
    freq: number,
    gainValue: number,
  ): OscillatorNode => {
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = ac.createGain();
    g.gain.value = gainValue;
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(tEnd + 0.35);
    nodes.push(g);
    sources.push(osc);
    return osc;
  };

  const osc1 = mkOsc("sine", f, 1.0);
  mkOsc("sine", 2 * f, 0.06);
  const osc3 = mkOsc("triangle", f, 0.1);

  // 숨소리
  const noise = ac.createBufferSource();
  noise.buffer = getNoiseBuffer(ac);
  noise.loop = true;
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2 * f;
  bp.Q.value = 1;
  const ng = ac.createGain();
  ng.gain.value = 0.012;
  noise.connect(bp);
  bp.connect(ng);
  ng.connect(master);
  noise.start(t0);
  noise.stop(tEnd + 0.35);
  nodes.push(bp, ng);
  sources.push(noise);

  // 비브라토: 5.2Hz LFO가 osc1·osc3 detune을 ±5 cent로, 0.35초 후 서서히
  if (vibratoOn) {
    const lfo = ac.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 5.2;
    const lfoGain = ac.createGain();
    lfoGain.gain.setValueAtTime(0, t0);
    lfoGain.gain.setValueAtTime(0, t0 + 0.35);
    lfoGain.gain.linearRampToValueAtTime(5, t0 + 0.9);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.detune);
    lfoGain.connect(osc3.detune);
    lfo.start(t0);
    lfo.stop(tEnd + 0.35);
    nodes.push(lfoGain);
    sources.push(lfo);
  }

  const voice: Voice = { master, nodes, sources, endTime: tEnd };
  currentVoice = voice;

  // 종료 후 모든 노드 disconnect
  const lastSource = sources[0] as OscillatorNode;
  lastSource.onended = () => {
    for (const n of nodes) n.disconnect();
    if (currentVoice === voice) currentVoice = null;
  };
}

/* ── 시퀀스 재생 ─────────────────────────────────────────── */

let seqToken = 0;

export interface SequenceItem {
  midi: number;
  beats: number;
}

/** 음 배열을 BPM에 맞춰 순차 재생. onStep(i)는 각 음 시작 시 호출 */
export async function playSequence(
  items: SequenceItem[],
  bpm: number,
  onStep?: (i: number) => void,
): Promise<void> {
  const token = ++seqToken;
  const beatSec = 60 / bpm;
  for (let i = 0; i < items.length; i++) {
    if (token !== seqToken) return; // 중지됨
    const item = items[i];
    onStep?.(i);
    const dur = item.beats * beatSec;
    playNote(item.midi, Math.max(dur * 0.92, 0.18));
    await new Promise((res) => setTimeout(res, dur * 1000));
  }
}

export function stopSequence(): void {
  seqToken++;
  if (currentVoice) releaseVoice(currentVoice, getCtx().currentTime, true);
}

/* ── 효과음 ─────────────────────────────────────────────── */

function blip(
  freq: number,
  at: number,
  dur: number,
  type: OscillatorType,
  vol: number,
): void {
  const ac = getCtx();
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
  osc.onended = () => {
    g.disconnect();
  };
}

/** 정답: 밝은 2음 상행 */
export function playCorrect(): void {
  const ac = getCtx();
  if (ac.state === "suspended") void ac.resume();
  blip(1046.5, 0, 0.12, "triangle", 0.22); // C6
  blip(1318.5, 0.1, 0.18, "triangle", 0.22); // E6
}

/** 오답: 짧은 저음 1개 */
export function playWrong(): void {
  const ac = getCtx();
  if (ac.state === "suspended") void ac.resume();
  blip(160, 0, 0.22, "triangle", 0.3);
}
