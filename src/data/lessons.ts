/**
 * 10개 레슨 커리큘럼 (L0~L9) — 설계 문서의 문구를 그대로 데이터로.
 * 카드 종류: explain(설명) / parts(부위 탭 인터랙티브) / try(운지 직접 만들기)
 *           / blow(길게 불기 카운트) / quiz(선다형) / song(첫 곡 도전)
 */
export type LessonCard =
  | { kind: "explain"; title: string; body: string; illust?: string }
  | { kind: "parts" }
  | { kind: "try"; instruction: string; targetNoteId: string; seedNoteId?: string }
  | { kind: "blow"; noteId: string; seconds: number; reps: number; instruction: string }
  | { kind: "quiz"; question: string; choices: string[]; answerIndex: number }
  | { kind: "song"; songIds: string[] };

export interface Lesson {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  cards: LessonCard[];
}

export const LESSONS: Lesson[] = [
  {
    id: "L0",
    title: "오카리나와 인사하기",
    emoji: "🏺",
    summary: "부위 이름 익히기 — 취구·노래구멍·운지구멍",
    cards: [
      {
        kind: "explain",
        title: "부위 이름 익히기",
        body: "취구(입에 무는 곳), 노래구멍(에지 — 소리가 나오는 곳, 절대 막지 않아요!), 운지구멍 10개, 작은 보조구멍 2개, 뒷면 엄지구멍 2개.",
        illust: "both",
      },
      { kind: "parts" },
      {
        kind: "quiz",
        question: "절대 막으면 안 되는 구멍은?",
        choices: ["노래구멍", "엄지구멍", "보조구멍", "검지구멍"],
        answerIndex: 0,
      },
    ],
  },
  {
    id: "L1",
    title: "바르게 잡기 ① 균형",
    emoji: "🤲",
    summary: "3점 지지 — 양손 엄지 + 입술",
    cards: [
      {
        kind: "explain",
        title: "3점으로 받치기",
        body: "악기는 \"양손 엄지 + 입술\"의 3점으로 받칩니다. 손가락은 누르는 게 아니라 살짝 덮는 것.",
        illust: "🤲",
      },
      {
        kind: "explain",
        title: "움켜쥐지 않기",
        body: "손바닥으로 움켜쥐면 ✗ — 손가락이 굳어 빠른 전환이 안 됩니다.\n새끼손가락은 구멍을 안 쓸 때 악기 가장자리에 살짝 걸쳐 받침대 역할.",
        illust: "✋",
      },
      {
        kind: "quiz",
        question: "OX 퀴즈 — \"악기는 손바닥으로 꽉 쥐는 게 안정적이다\"",
        choices: ["O", "X"],
        answerIndex: 1,
      },
    ],
  },
  {
    id: "L2",
    title: "바르게 잡기 ② 손가락",
    emoji: "👆",
    summary: "지문 패드로 평평하게 덮기",
    cards: [
      {
        kind: "explain",
        title: "패드로 덮기",
        body: "손가락 \"끝\"이 아니라 지문이 있는 패드 부분으로 평평하게 덮어요.",
        illust: "👆",
      },
      {
        kind: "explain",
        title: "1cm만 들기",
        body: "손가락을 뗄 때는 구멍에서 1cm 이내로만 — 높이 들면 다음 운지가 늦어요.\n손가락을 세워 콕 찍듯 막으면 ✗ (구멍이 새기 쉬움).",
        illust: "📏",
      },
      {
        kind: "quiz",
        question: "구멍은 어디로 막을까요?",
        choices: ["손가락 끝", "지문 패드", "손톱", "손바닥"],
        answerIndex: 1,
      },
    ],
  },
  {
    id: "L3",
    title: "첫 소리 내기 — \"시\"",
    emoji: "🎶",
    summary: "가장 쉬운 운지로 첫 소리",
    cards: [
      {
        kind: "explain",
        title: "가장 쉬운 \"시\"",
        body: "운지는 가장 쉬운 \"시\"(양손 엄지만 막기).\n혀로 \"투-\" 하고 시작해요(텅잉). 입김은 끝까지 일정하게.",
        illust: "🎶",
      },
      {
        kind: "try",
        instruction: "시 운지를 만들어 보세요 (양손 엄지만 막기)",
        targetNoteId: "si",
        seedNoteId: "highRe",
      },
      {
        kind: "blow",
        noteId: "si",
        seconds: 3,
        reps: 3,
        instruction: "재생 버튼과 함께 3초 길게 불기 × 3회 — 앱이 시 음을 3초 들려주면 따라 부세요",
      },
    ],
  },
  {
    id: "L4",
    title: "오른손 익히기 — 미·레·도",
    emoji: "👉",
    summary: "미→레→도 내려가기",
    cards: [
      {
        kind: "explain",
        title: "오른손 차례",
        body: "미(오른손 전부 열기) → 레(검지만 막기) → 도(검지+중지 막기) 순서로 내려가기.",
        illust: "👉",
      },
      { kind: "try", instruction: "미 운지를 만들어 보세요 (오른손 전부 열기)", targetNoteId: "mi", seedNoteId: "si" },
      { kind: "try", instruction: "레 운지를 만들어 보세요 (오른손 검지만 막기)", targetNoteId: "re", seedNoteId: "mi" },
      { kind: "try", instruction: "도 운지를 만들어 보세요 (검지+중지 막기)", targetNoteId: "do", seedNoteId: "re" },
      {
        kind: "quiz",
        question: "레에서 도로 갈 때 막는 손가락은?",
        choices: ["오른손 검지(2)", "오른손 중지(3)", "오른손 약지(4)", "오른손 새끼(5)"],
        answerIndex: 1,
      },
    ],
  },
  {
    id: "L5",
    title: "왼손 익히기 — 파·솔·라·시",
    emoji: "👈",
    summary: "왼손을 하나씩 열기",
    cards: [
      {
        kind: "explain",
        title: "왼손 차례",
        body: "오른손은 전부 연 채로, 이제 왼손을 하나씩 엽니다.",
        illust: "👈",
      },
      { kind: "try", instruction: "파 운지를 만들어 보세요 (왼손 새끼 열기)", targetNoteId: "fa", seedNoteId: "mi" },
      { kind: "try", instruction: "솔 운지를 만들어 보세요 (왼손 약지까지 열기)", targetNoteId: "sol", seedNoteId: "fa" },
      { kind: "try", instruction: "라 운지를 만들어 보세요 (왼손 중지까지 열기)", targetNoteId: "la", seedNoteId: "sol" },
      { kind: "try", instruction: "시 운지를 만들어 보세요 (양손 엄지만 남기기)", targetNoteId: "si", seedNoteId: "la" },
      {
        kind: "quiz",
        question: "파 운지에서 여는 왼손 손가락은?",
        choices: ["검지(2)", "중지(3)", "약지(4)", "새끼(5)"],
        answerIndex: 3,
      },
    ],
  },
  {
    id: "L6",
    title: "낮은 음의 세계 — 낮은 시 · 낮은 라",
    emoji: "🌊",
    summary: "보조구멍의 정체 + 여린 입김",
    cards: [
      {
        kind: "explain",
        title: "보조구멍의 정체",
        body: "작은 보조구멍 2개의 정체가 여기서 등장! 낮은 음을 내기 위한 구멍이에요.\n낮은 음일수록 입김은 여리고 따뜻하게(게이지 1).",
        illust: "🌊",
      },
      { kind: "try", instruction: "낮은 시 운지를 만들어 보세요", targetNoteId: "lowSi", seedNoteId: "do" },
      { kind: "try", instruction: "낮은 라 운지를 만들어 보세요 (전부 막기)", targetNoteId: "lowLa", seedNoteId: "lowSi" },
      {
        kind: "quiz",
        question: "낮은 라에서 열어 두는 구멍 수는?",
        choices: ["0개(전부 막기)", "1개", "2개", "엄지만 열기"],
        answerIndex: 0,
      },
    ],
  },
  {
    id: "L7",
    title: "높은 음과 엄지 — 높은 도 · 높은 레",
    emoji: "🚀",
    summary: "뒷면 엄지를 떼는 법 + 센 입김",
    cards: [
      {
        kind: "explain",
        title: "이제 뒷면 차례",
        body: "높은 도는 오른손 엄지를 떼고, 높은 레는 모두 엽니다.\n엄지를 떼면 악기가 흔들리기 쉬워요 → 새끼손가락 받침과 입술 지지를 기억!\n높은 음일수록 입김은 빠르고 세게(게이지 5).",
        illust: "🚀",
      },
      { kind: "try", instruction: "높은 도 운지를 만들어 보세요 (왼손 엄지만 남기기)", targetNoteId: "highDo", seedNoteId: "si" },
      { kind: "try", instruction: "높은 레 운지를 만들어 보세요 (모두 열기)", targetNoteId: "highRe", seedNoteId: "highDo" },
    ],
  },
  {
    id: "L8",
    title: "반음 첫걸음 — 파♯과 시♭",
    emoji: "🎹",
    summary: "교차운지 입문 (완료 시 반음 표시 개방!)",
    cards: [
      {
        kind: "explain",
        title: "교차운지란?",
        body: "\"교차운지\": 아래 구멍을 막은 채 위 구멍을 여는 방법으로 반음을 만들어요.",
        illust: "🎹",
      },
      { kind: "try", instruction: "파♯ 운지를 만들어 보세요 (새끼 막고 약지 열기)", targetNoteId: "faSharp", seedNoteId: "fa" },
      { kind: "try", instruction: "낮은 라♯·시♭ 운지를 만들어 보세요 (보조구멍만 열기)", targetNoteId: "lowLaSharp", seedNoteId: "lowLa" },
      {
        kind: "explain",
        title: "반음 개방!",
        body: "이 레슨을 마치면 운지표의 \"반음 표시\"가 자동으로 켜집니다. 검은건반 음들을 탐험해 보세요!",
        illust: "✨",
      },
    ],
  },
  {
    id: "L9",
    title: "첫 곡 도전!",
    emoji: "🏆",
    summary: "비행기 · 학교종 완주하기",
    cards: [{ kind: "song", songIds: ["airplane", "school-bell"] }],
  },
];

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(
  LESSONS.map((l) => [l.id, l]),
);
