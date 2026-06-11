import { Component, type ReactNode } from "react";

interface State {
  hasError: boolean;
}

/** 최상위 에러 바운더리 — 문제가 생겨도 흰 화면 대신 복구 안내를 보여준다 */
export default class ErrorBoundary extends Component<
  { children: ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown): void {
    console.error("[오카리나 운지 마스터] 렌더링 오류:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center p-6 bg-bisque">
          <div className="bg-white rounded-card shadow-card p-6 text-center max-w-sm">
            <div className="text-5xl mb-3" aria-hidden>
              🫖
            </div>
            <h1 className="text-xl font-extrabold mb-2">문제가 생겼어요</h1>
            <p className="text-sm text-subtext mb-5">
              일시적인 오류일 수 있어요. 새로고침하면 대부분 해결됩니다.
              진행도는 안전하게 저장되어 있어요.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-8 py-3 rounded-xl bg-cobalt text-white font-extrabold min-h-[48px]"
            >
              새로고침
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
