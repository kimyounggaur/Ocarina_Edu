/**
 * localStorage를 쓸 수 없는 환경(사생활 보호 모드, 샌드박스 등)에서도
 * 앱이 죽지 않도록 메모리 폴백을 제공하는 안전한 스토리지.
 */
const memory = new Map<string, string>();

function canUseLocalStorage(): boolean {
  try {
    const probe = "__ocarina_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

const usable = typeof window !== "undefined" && canUseLocalStorage();

export const safeStorage = {
  getItem(key: string): string | null {
    if (usable) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return memory.get(key) ?? null;
      }
    }
    return memory.get(key) ?? null;
  },
  setItem(key: string, value: string): void {
    if (usable) {
      try {
        window.localStorage.setItem(key, value);
        return;
      } catch {
        /* 용량 초과 등 — 메모리로 폴백 */
      }
    }
    memory.set(key, value);
  },
  removeItem(key: string): void {
    if (usable) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* noop */
      }
    }
    memory.delete(key);
  },
};
