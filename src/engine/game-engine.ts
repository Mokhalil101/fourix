export type Player = 1 | 2;
export type Board = number[]; // 42 cells, row 0 is the top
export const COLS = 7, ROWS = 6;
export const LINES: number[][] = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]])
  if (r + 3*dr < ROWS && c + 3*dc >= 0 && c + 3*dc < COLS) LINES.push([0,1,2,3].map(i => (r+dr*i)*COLS + c + dc*i));
export const createBoard = (): Board => Array(ROWS * COLS).fill(0);
export function dropRow(b: Board, col: number): number {
  if (!Number.isInteger(col) || col < 0 || col >= COLS) return -1;
  for (let r = ROWS - 1; r >= 0; r--) if (!b[r*COLS + col]) return r;
  return -1;
}
export const winningLine = (b: Board, p: Player) => LINES.find(l => l.every(i => b[i] === p)) ?? null;
export function applyMove(b: Board, col: number, p: Player) {
  const r = dropRow(b, col);
  if (r < 0) return null;
  const board = [...b];
  board[r*COLS + col] = p;
  const line = winningLine(board, p);
  return { board, line: line ?? [], winner: line ? p : 0, done: !!line || board.every(Boolean), next: (3 - p) as Player };
}
