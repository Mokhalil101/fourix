import test from 'node:test';
import assert from 'node:assert/strict';
import { choose, type Level } from '../src/ai/difficulty';
import { applyMove, createBoard, dropRow, type Player } from '../src/engine/game-engine';
import { newMatch, reducer } from '../src/engine/match';

let seed = 7;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('every level returns a legal move on crowded boards', () => {
  for (const level of ['easy', 'medium', 'hard'] as Level[]) {
    let board = createBoard(), p: Player = 1;
    for (;;) {
      const col = choose(board, p, level);
      assert.ok(dropRow(board, col) >= 0, `${level} chose a full column`);
      const m = applyMove(board, col, p)!;
      if (m.done) break;
      board = m.board; p = m.next;
    }
  }
});
test('hard beats easy', () => {
  let wins = 0;
  for (let game = 0; game < 6; game++) {
    const hard: Player = game % 2 ? 2 : 1;
    let board = createBoard(), p: Player = 1;
    for (;;) {
      const m = applyMove(board, choose(board, p, p === hard ? 'hard' : 'easy'), p)!;
      if (m.done) { if (m.winner === hard) wins++; break; }
      board = m.board; p = m.next;
    }
  }
  assert.ok(wins >= 5, `hard won ${wins} of 6`);
});
test('restart and rematch reset the board', () => {
  const played = reducer(newMatch(), { type: 'drop' });
  for (const type of ['restart', 'rematch'] as const) assert.equal(reducer(played, { type }).board.some(Boolean), false);
});
