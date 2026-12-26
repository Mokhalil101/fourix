import test from 'node:test';
import assert from 'node:assert/strict';
import { newMatch, reducer } from '../src/engine/match';

test('match turns, scoring and rematch', () => {
  let m = newMatch();
  assert.equal(reducer(m, { type: 'drop', by: 2 }), m); // not your turn
  for (const col of [0, 1, 0, 1, 0, 1, 0]) m = reducer(m, { type: 'drop', col });
  assert.deepEqual([m.done, m.winner, m.scores], [true, 1, [1, 0]]);
  assert.equal(reducer(m, { type: 'drop', col: 2 }), m); // finished match is frozen
  const again = reducer(m, { type: 'rematch' });
  assert.deepEqual([again.turn, again.scores, again.board.some(Boolean)], [2, [1, 0], false]);
});
