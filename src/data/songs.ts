/** 동요 데이터 — [noteId, 박자] 쌍. 설계 고정값 */
export interface Song {
  id: string;
  title: string;
  tempo: number;
  notes: [string, number][];
}

export const SONGS: Song[] = [
  {
    id: "airplane",
    title: "비행기",
    tempo: 80,
    notes: [
      ["mi", 1], ["re", 1], ["do", 1], ["re", 1], ["mi", 1], ["mi", 1], ["mi", 2],
      ["re", 1], ["re", 1], ["re", 2], ["mi", 1], ["sol", 1], ["sol", 2],
      ["mi", 1], ["re", 1], ["do", 1], ["re", 1], ["mi", 1], ["mi", 1], ["mi", 1], ["mi", 1],
      ["re", 1], ["re", 1], ["mi", 1], ["re", 1], ["do", 4],
    ],
  },
  {
    id: "school-bell",
    title: "학교종",
    tempo: 92,
    notes: [
      ["sol", 1], ["sol", 1], ["la", 1], ["la", 1], ["sol", 1], ["sol", 1], ["mi", 2],
      ["sol", 1], ["sol", 1], ["mi", 1], ["mi", 1], ["re", 4],
      ["sol", 1], ["sol", 1], ["la", 1], ["la", 1], ["sol", 1], ["sol", 1], ["mi", 2],
      ["sol", 1], ["mi", 1], ["re", 1], ["mi", 1], ["do", 4],
    ],
  },
];

export const SONG_MAP: Record<string, Song> = Object.fromEntries(
  SONGS.map((s) => [s.id, s]),
);
