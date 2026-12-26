import { dropRow, winningLine, type Board, type Player } from '../engine/game-engine';
import { evaluate } from './evaluation';

const ORDER = [3, 2, 4, 1, 5, 0, 6]; // centre first
export const legalMoves = (b: Board) => ORDER.filter((c) => !b[c]);
export function isWinningMove(b: Board, col: number, p: Player) {
  const i = dropRow(b, col) * 7 + col;
  b[i] = p;
  const won = !!winningLine(b, p);
  b[i] = 0;
  return won;
}
type Entry = { depth: number; value: number; move: number; flag: -1 | 0 | 1 };

// Negamax with alpha-beta pruning and a transposition table. Throws TIMEOUT past the deadline.
export const TIMEOUT = 'time';
export function createSearch(deadline: number) {
  const table = new Map<string, Entry>();
  let nodes = 0;
  return function search(b: Board, depth: number, alpha: number, beta: number, p: Player): number {
    if (!(++nodes & 1023) && Date.now() > deadline) throw TIMEOUT;
    const moves = legalMoves(b);
    if (!moves.length) return 0;
    for (const c of moves) if (isWinningMove(b, c, p)) return 100000 + depth;
    if (!depth) return evaluate(b, p);
    const key = b.join('') + p, hit = table.get(key), start = alpha;
    if (hit) {
      if (hit.depth >= depth) {
        if (hit.flag === 0) return hit.value;
        if (hit.flag > 0) alpha = Math.max(alpha, hit.value); else beta = Math.min(beta, hit.value);
        if (alpha >= beta) return hit.value;
      }
      moves.splice(moves.indexOf(hit.move), 1);
      moves.unshift(hit.move);
    }
    let best = -1e9, bestMove = moves[0];
    for (const c of moves) {
      const i = dropRow(b, c) * 7 + c;
      b[i] = p;
      const value = -search(b, depth - 1, -beta, -alpha, (3 - p) as Player);
      b[i] = 0;
      if (value > best) { best = value; bestMove = c; }
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    if (table.size > 3e5) table.clear();
    table.set(key, { depth, value: best, move: bestMove, flag: best <= start ? -1 : best >= beta ? 1 : 0 });
    return best;
  };
}
