import { applyMove, createBoard, type Board, type Player } from './game-engine';
export type Match = { board: Board; turn: Player; starter: Player; selected: number; line: number[]; winner: number; done: boolean; scores: [number, number] };
export type Action = { type: 'select'; col: number } | { type: 'drop'; col?: number; by?: Player } | { type: 'rematch' } | { type: 'restart' };
export const newMatch = (starter: Player = 1, scores: [number, number] = [0, 0]): Match =>
  ({ board: createBoard(), turn: starter, starter, selected: 3, line: [], winner: 0, done: false, scores });
export function reducer(m: Match, a: Action): Match {
  if (a.type === 'restart') return newMatch(m.starter, m.scores);
  if (a.type === 'rematch') return newMatch((3 - m.starter) as Player, m.scores);
  if (m.done) return m;
  if (a.type === 'select') return { ...m, selected: (a.col + 7) % 7 };
  if (a.by && a.by !== m.turn) return m;
  const col = a.col ?? m.selected;
  const r = applyMove(m.board, col, m.turn);
  if (!r) return m;
  const scores: [number, number] = [...m.scores];
  if (r.winner) scores[r.winner - 1]++;
  return { ...m, board: r.board, line: r.line, winner: r.winner, done: r.done, scores, selected: col, turn: r.done ? m.turn : r.next };
}
