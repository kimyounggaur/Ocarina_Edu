import { midiToFreq } from "../data/notes";

/**
 * 마이크 피치 인식 — 자기상관(ACF2+) 방식.
 * ① RMS < 0.01 → 무음(null)
 * ② 버퍼 양 끝의 임계값 미만 구간 트림
 * ③ 모든 lag 상관값 → 첫 골짜기 이후 최대 피크 lag
 * ④ 3점 파라볼릭 보간으로 소수점 lag 보정 → f = sampleRate / lag
 * ⑤ 유효 범위 80~1600Hz, 최근 5프레임 중앙값 스무딩
 * 소리는 기기 안에서만 분석되며 어디에도 저장·전송되지 않는다.
 */
export function centsOff(f: number, targetMidi: number): number {
  return 1200 * Math.log2(f / midiToFreq(targetMidi));
}

/** (내부 알고리즘 — 검증 용이성을 위해 export) */
export function autoCorrelate(input: Float32Array, sampleRate: number): number | null {
  let buf = input;
  let size = buf.length;

  let rms = 0;
  for (let i = 0; i < size; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.01) return null; // 무음

  // 양 끝 트림 — 진폭이 작은 구간 제거
  const thres = 0.2;
  let r1 = 0;
  let r2 = size - 1;
  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(buf[i]) < thres) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(buf[size - i]) < thres) {
      r2 = size - i;
      break;
    }
  }
  buf = buf.slice(r1, r2);
  size = buf.length;
  if (size < 64) return null;

  // 자기상관
  const c = new Float64Array(size);
  for (let lag = 0; lag < size; lag++) {
    let sum = 0;
    for (let j = 0; j < size - lag; j++) sum += buf[j] * buf[j + lag];
    c[lag] = sum;
  }

  // 첫 골짜기 찾기
  let d = 0;
  while (d < size - 1 && c[d] > c[d + 1]) d++;

  // 골짜기 이후 최대 피크
  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }
  if (maxpos <= 0) return null;

  // 파라볼릭 보간
  let t0 = maxpos;
  const x1 = c[t0 - 1] ?? c[t0];
  const x2 = c[t0];
  const x3 = c[t0 + 1] ?? c[t0];
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  if (a !== 0) t0 = t0 - b / (2 * a);

  const freq = sampleRate / t0;
  if (freq < 80 || freq > 1600) return null;
  return freq;
}

function median(arr: number[]): number {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

export type PitchStatus = "idle" | "requesting" | "active" | "denied" | "error";

export class PitchDetector {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private raf = 0;
  private recent: number[] = [];
  /** 스무딩된 주파수(무음이면 null)를 매 프레임 전달 */
  onPitch: ((freq: number | null) => void) | null = null;

  static supported(): boolean {
    return (
      typeof navigator !== "undefined" &&
      !!navigator.mediaDevices?.getUserMedia &&
      typeof AudioContext !== "undefined"
    );
  }

  async start(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });
    this.ctx = new AudioContext();
    await this.ctx.resume();
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    src.connect(this.analyser);

    const buf = new Float32Array(this.analyser.fftSize);
    const tick = () => {
      if (!this.analyser || !this.ctx) return;
      this.analyser.getFloatTimeDomainData(buf);
      const raw = autoCorrelate(buf, this.ctx.sampleRate);
      if (raw !== null) {
        this.recent.push(raw);
        if (this.recent.length > 5) this.recent.shift();
        this.onPitch?.(median(this.recent));
      } else {
        this.onPitch?.(null);
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** 페이지 이탈 시 반드시 호출 — 마이크 스트림 해제 */
  stop(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.recent = [];
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    this.stream = null;
    this.analyser = null;
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}
