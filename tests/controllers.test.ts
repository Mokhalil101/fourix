import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

test('two controllers join and only the player on turn can drop', () => {
  const html = readFileSync('public/index.html', 'utf8');
  const w = new JSDOM(html.replace(/<script[\s\S]*<\/script>/, ''), {runScripts: 'dangerously', url: 'http://x'}).window as any;
  let frame = () => {};
  w.requestAnimationFrame = (f: () => void) => { frame = f; };
  w.setTimeout = () => 0; w.setInterval = () => 0;
  const pads = [0, 1].map(index => ({index, axes: [0, 0], buttons: Array.from({length: 16}, () => ({pressed: false}))}));
  Object.defineProperty(w.navigator, 'getGamepads', {value: () => pads});
  // Real <script> tags, so top-level const and let are shared as in a browser.
  const run = (code: string) => { const el = w.document.createElement('script'); el.textContent = code; w.document.body.append(el); };
  const read = (expr: string) => { run(`window.__v = ${expr}`); return w.__v; };
  run(readFileSync('public/ai-core.js', 'utf8'));
  run(html.slice(html.indexOf('<script>\nconst E') + 8, html.indexOf('</script>', html.indexOf('<script>\nconst E'))));
  run(readFileSync('public/extras.js', 'utf8'));
  const tap = (i: number) => { pads[i].buttons[0].pressed = true; frame(); pads[i].buttons[0].pressed = false; frame(); };
  run('setup("local")'); frame();
  run('start("local")');
  assert.equal(read('screen'), 'setup'); // blocked until both join
  tap(1); tap(0);
  assert.deepEqual({...read('owner')}, {1: 1, 0: 2});
  run('start("local")');
  const discs = () => read('G.b.filter(Boolean).length');
  tap(0); assert.equal(discs(), 0); // player 2 cannot move first
  tap(1); assert.equal(discs(), 1);

  // New menu and controller remapping
  run(readFileSync('public/premium.js', 'utf8'));
  run('menu()');
  assert.equal(read('document.querySelectorAll(".card").length'), 3);
  let queue: any[] = [];
  w.requestAnimationFrame = (f: any) => { queue.push(f); };
  const step = () => { const q = queue; queue = []; q.forEach(f => f()); };
  run('settings(); document.querySelector(\'[data-a="map:left"]\').click()');
  step(); pads[0].buttons[4].pressed = true; step(); pads[0].buttons[4].pressed = false; step(); step();
  assert.equal(read('cfg.pad.left'), 4);
});
