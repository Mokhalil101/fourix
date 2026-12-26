import { dropRow, winningLine, type Board, type Player } from '../engine/game-engine';
import { TIMEOUT, createSearch, isWinningMove, legalMoves } from './minimax';

export type Level = 'easy' | 'medium' | 'hard' | 'impossible';
const DEPTH: Record<Level, number> = { easy: 2, medium: 3, hard: 7, impossible: 42 };

export function choose(board: Board, p: Player, level: Level): number {
  const b = [...board], other = (3 - p) as Player, moves = legalMoves(b);
  const random = () => moves[(Math.random() * moves.length) | 0];
  const win = moves.find((c) => isWinningMove(b, c, p));
  const block = moves.find((c) => isWinningMove(b, c, other));
  if (level === 'easy') {
    if (win !== undefined && Math.random() < 0.7) return win;
    if (block !== undefined && Math.random() < 0.5) return block;
    if (Math.random() < 0.5) return random();
  } else {
    if (win !== undefined) return win;
    if (block !== undefined) return block;
  }
  const search = createSearch(Date.now() + (level === 'impossible' ? 2500 : 8000));
  let best = moves[0];
  try {
    for (let depth = 1; depth <= DEPTH[level]; depth++) {
      let top = -1e9, pick = best;
      for (const c of [best, ...moves.filter((m) => m !== best)]) {
        const i = dropRow(b, c) * 7 + c;
        b[i] = p;
        const value = winningLine(b, p) ? 1e6 : -search(b, depth - 1, -1e9, -top, other);
        b[i] = 0;
        if (value > top) { top = value; pick = c; }
      }
      best = pick;
      if (Math.abs(top) >= 1e5) break;
    }
  } catch (e) {
    if (e !== TIMEOUT) throw e;
  }
  return best;
}
