import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyMove, createBoard, dropRow, winningLine} from '../src/engine/game-engine';

const at = (cells: number[], p = 1) => { const b = createBoard(); cells.forEach(i => b[i] = p); return b; };
test('wins in all four directions', () => {
  for (const l of [[35,36,37,38], [14,21,28,35], [38,30,22,14], [14,22,30,38]]) assert.ok(winningLine(at(l), 1));
  assert.equal(winningLine(at([5,6,7,8]), 1), null); // no wrap between rows
});
test('full column and invalid moves', () => {
  const b = at([0,7,14,21,28,35]);
  for (const c of [0, -1, 7, 1.5]) assert.equal(applyMove(b, c, 1), null);
});
test('turns and draw', () => {
  assert.equal(applyMove(createBoard(), 3, 1)!.next, 2);
  const full = createBoard().map((_, i) => ((i % 7) + 2 * Math.floor(i / 7)) % 4 < 2 ? 1 : 2);
  const p = full[0] as 1 | 2; full[0] = 0;
  const m = applyMove(full, 0, p)!;
  assert.deepEqual([m.done, m.winner], [true, 0]);
});

const ai = new Function(readFileSync('public/ai-core.js', 'utf8') + 'return core()')();
test('AI takes wins, blocks, and stays legal', () => {
  for (const level of ['medium', 'hard', 'impossible']) {
    assert.equal(ai.choose(at([35,36,37], 2), 2, level), 3);
    assert.equal(ai.choose(at([35,36,37], 1), 2, level), 3);
  }
  const b = at([0,7,14,21,28,35]);
  for (let i = 0; i < 30; i++) assert.ok(dropRow(b, ai.choose(b, 2, 'easy')) >= 0);
});

test('server rejects bad moves (fake database)', async () => {
  Object.assign(process.env, {SUPABASE_URL: 'http://db', SUPABASE_SERVICE_ROLE_KEY: 's', SUPABASE_ANON_KEY: 'a'});
  let room: any;
  const saved: [string, any][] = [];
  globalThis.fetch = (async (url: string, o: any) => {
    const body = o.body && JSON.parse(o.body);
    if (url.includes('/rooms')) {
      if (o.method === 'POST') room = {board: createBoard(), moves: [], line: [], scores: [0,0], rematch: [false,false], turn: 1, winner: 0, games: 0, status: 'waiting', version: 0, ...body};
      if (o.method === 'PATCH') Object.assign(room, body);
      return new Response(JSON.stringify(o.method === 'DELETE' ? [] : [room]));
    }
    if (url.includes('/auth/')) return new Response(JSON.stringify({id: 'user-1'}));
    if (o.method === 'POST') saved.push([url.split('/').pop()!, body]);
    return new Response('[]');
  }) as any;
  const {POST} = await import('../src/app/api/game/route');
  const call = async (b: object) => { const r = await POST(new Request('http://x', {method: 'POST', body: JSON.stringify(b)})); return {status: r.status, ...await r.json()}; };
  const host = await call({action: 'create', name: 'A'});
  const code = host.code;
  const guest = await call({action: 'join', code, name: 'B'});
  assert.equal((await call({action: 'join', code})).status, 400);
  assert.equal((await call({action: 'move', code, token: guest.token, col: 0})).status, 400);
  assert.equal((await call({action: 'move', code, token: 'bad', col: 0})).status, 403);
  assert.equal((await call({action: 'move', code, token: host.token, col: 9})).status, 400);
  assert.equal((await call({action: 'move', code, token: host.token, col: 0})).turn, 2);
  assert.equal(saved.filter(([t]) => t === 'moves').length, 1);
  Object.assign(room, {u1: 'user-1'});
  for (const [t, col] of [[guest, 1], [host, 0], [guest, 1], [host, 0], [guest, 1], [host, 0]] as const) await call({action: 'move', code, token: t.token, col});
  assert.deepEqual(saved.filter(([t]) => t === 'results').map(([, r]) => [r.user_id, r.winner]), [['user-1', 1]]);
});
