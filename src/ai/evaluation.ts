import { LINES, type Board, type Player } from '../engine/game-engine';
export function evaluate(b: Board, p: Player): number {
  let score = 0;
  for (const line of LINES) {
    let mine = 0, theirs = 0;
    for (const i of line) { if (b[i] === p) mine++; else if (b[i]) theirs++; }
    if (mine && !theirs) score += mine === 3 ? 50 : mine === 2 ? 5 : 0;
    if (theirs && !mine) score -= theirs === 3 ? 60 : theirs === 2 ? 5 : 0;
  }
  for (let r = 0; r < 6; r++) { const v = b[r * 7 + 3]; if (v) score += v === p ? 6 : -6; }
  return score;
}
