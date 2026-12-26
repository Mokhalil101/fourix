'use client';
import { useEffect, useReducer, useRef, useState } from 'react';
import Board from '../../components/board/Board';
import Clock from '../../components/ui/Clock';
import { newMatch, reducer } from '../../engine/match';
import { read, readConfig } from '../../lib/storage';
import { saveResult } from '../../lib/account';
import Modal from '../../components/ui/Modal';
import Shell, { btn as shellBtn, card, main } from '../../components/ui/Shell';
import { beep } from '../../lib/sound';

const btn = shellBtn;
const levels = ['easy', 'medium', 'hard', 'impossible'];

export default function Play() {
  const [match, dispatch] = useReducer(reducer, undefined, () => newMatch());
  const [mode, setMode] = useState<'local' | 'ai'>('local');
  const [level, setLevel] = useState('medium');
  const [names, setNames] = useState(['Player 1', 'Player 2']);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [seats, setSeats] = useState<Record<number, number>>({});
  const [notice, setNotice] = useState('');
  const startedAt = useRef(0);
  const ai = mode === 'ai';
  useEffect(() => { if (new URLSearchParams(location.search).get('mode') === 'ai') setMode('ai'); }, []);
  const name = (p: number) => (ai && p === 2 ? `AI (${level})` : names[p - 1] || `Player ${p}`);
  const active = started && !paused && !match.done;
  const human = active && !(ai && match.turn === 2);
  const drop = (col?: number) => { if (human) dispatch({ type: 'drop', col }); };

  // The handler is stored in a ref so the polling loop never restarts and held buttons never repeat.
  const onPad = useRef<(pad: number, a: string) => void>(() => {});
  onPad.current = (pad, a) => {
    const seat = seats[pad];
    if (!started) {
      const free = [1, 2].find((p) => !Object.values(seats).includes(p));
      if (a === 'drop' && !seat && free) { setSeats({ ...seats, [pad]: free }); beep(523, 784); }
      return;
    }
    if (a === 'pause') return setPaused(!paused);
    if (a === 'drop' && match.done) return dispatch({ type: 'rematch' });
    if (!human || (!ai && seat && seat !== match.turn)) return;
    if (a === 'drop') drop();
    else dispatch({ type: 'select', col: match.selected + (a === 'left' ? -1 : 1) });
  };

  useEffect(() => {
    let frame = 0;
    const held: Record<string, boolean> = {};
    const cfg = readConfig();
    const poll = () => {
      for (const pad of navigator.getGamepads?.() ?? []) {
        if (!pad) continue;
        const b = (i: number) => !!pad.buttons[i]?.pressed;
        const now = { drop: b(cfg.drop), pause: b(cfg.pad.pause), left: b(cfg.pad.left) || pad.axes[0] < -0.6, right: b(cfg.pad.right) || pad.axes[0] > 0.6 };
        for (const [a, on] of Object.entries(now)) {
          if (on && !held[pad.index + a]) onPad.current(pad.index, a);
          held[pad.index + a] = on;
        }
      }
      frame = requestAnimationFrame(poll);
    };
    poll();
    const lost = (e: GamepadEvent) => {
      setSeats((s) => { const next = { ...s }; delete next[e.gamepad.index]; return next; });
      setNotice('Controller disconnected'); setPaused(true); beep(300, 220);
    };
    const found = () => setNotice('Controller connected');
    addEventListener('gamepaddisconnected', lost);
    addEventListener('gamepadconnected', found);
    return () => { cancelAnimationFrame(frame); removeEventListener('gamepaddisconnected', lost); removeEventListener('gamepadconnected', found); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'Escape' && started) setPaused((p) => !p);
      if (/^[1-7]$/.test(e.key)) return drop(Number(e.key) - 1);
      const all = readConfig().keys, key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const own = ai ? all.flat() : all[match.turn - 1];
      const j = own.indexOf(key) % 3;
      if (j < 0 || !human) return;
      e.preventDefault();
      if (j === 2) { if (!e.repeat) drop(); } else dispatch({ type: 'select', col: match.selected + (j ? 1 : -1) });
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!ai || !active || match.turn !== 2) return;
    const worker = new Worker('/ai-worker.js');
    worker.onmessage = (e) => dispatch({ type: 'drop', col: e.data, by: 2 });
    const timer = setTimeout(() => worker.postMessage([match.board, 2, level]), 400);
    return () => { clearTimeout(timer); worker.terminate(); };
  }, [ai, active, match.board, match.turn, level]);

  useEffect(() => { if (match.board.some(Boolean)) beep(match.turn === 1 ? 440 : 330); else startedAt.current = Date.now(); }, [match.board]);

  useEffect(() => {
    if (!match.done) return;
    beep(...(match.winner ? [523, 659, 784] : [300, 300]));
    const entry = { mode, level, names: [name(1), name(2)], w: match.winner, sec: Math.round((Date.now() - startedAt.current) / 1000), at: Date.now() };
    void saveResult(entry);
    try { localStorage.setItem('fx-hist', JSON.stringify([entry, ...read('fx-hist', [])].slice(0, 500))); } catch {}
  }, [match.done]);

  const title = <h1 className="flex items-center justify-center gap-3 text-4xl font-black [text-shadow:0_0_24px_#8B5CF6]"><img src="/logo.svg" alt="FOURIX logo" width={44} height={44} className="rounded-lg" />FOURIX</h1>;

  if (!started) return (
    <Shell title={ai ? 'Single player' : 'Local multiplayer'} color={ai ? '#22D3EE' : '#FF3D81'}>
      <div className="grid grid-cols-2 gap-2">
        {(['local', 'ai'] as const).map((m) => <button key={m} aria-pressed={mode === m} className={`${btn} ${mode === m ? 'ring-2 ring-[#22D3EE] shadow-[0_0_18px_#22D3EE]' : 'opacity-60'}`} onClick={() => setMode(m)}>{m === 'ai' ? '🤖 Vs AI' : '👥 Two players'}</button>)}
      </div>
      <section className={`${card} flex flex-col gap-3`}>
        {(ai ? [0] : [0, 1]).map((i) => (
          <label key={i} className="text-left font-bold" style={{ color: i ? '#FACC15' : '#FF3D81' }}>● Player {i + 1}
            <input className="mt-1 w-full rounded-xl border border-current bg-[#090912] px-4 py-3 text-white outline-none" maxLength={14} aria-label={`Player ${i + 1} name`} value={names[i]} onChange={(e) => setNames(names.map((n, j) => (j === i ? e.target.value : n)))} />
            <small className="font-normal opacity-80">{Object.values(seats).includes(i + 1) ? '🎮 Controller ready ✓' : 'Press ✕ to join with a controller'}</small>
          </label>
        ))}
        {ai && <div className="grid grid-cols-2 gap-2">{levels.map((l, i) => <button key={l} aria-pressed={l === level} onClick={() => setLevel(l)} className={`${btn} capitalize ${l === level ? 'font-bold ring-2 ring-white' : 'opacity-60'}`}>{l} <small aria-hidden>{'★'.repeat(i + 1)}</small></button>)}</div>}
      </section>
      <button className={main} onClick={() => setStarted(true)}>Start match</button>
    </Shell>
  );

  const status = match.done ? (match.winner ? `${name(match.winner)} wins 🏆` : 'It’s a draw') : paused ? 'Paused' : ai && match.turn === 2 ? 'AI is thinking…' : `${name(match.turn)}’s turn`;

  return (
    <main className="mx-auto w-full max-w-[max(300px,min(36rem,calc(100dvh-19rem)))] p-4 text-center">
      {title}
      <p className="my-3 text-lg" aria-live="polite">{status}</p>
      <p className="mb-2"><span className="text-[#FF3D81]">{name(1)}: {match.scores[0]}</span>{' / '}<span className="text-[#FACC15]">{name(2)}: {match.scores[1]}</span></p>
      <Clock running={active} reset={!match.board.some(Boolean)} />
      <Board match={match} onSelect={(col) => { if (human) dispatch({ type: 'select', col }); }} onDrop={drop} />
      {match.done && (
        <Modal title={status.replace(' 🏆', '')} color={match.winner === 2 ? '#FACC15' : match.winner ? '#FF3D81' : '#22D3EE'} delay={0.9} party={!!match.winner && !(ai && match.winner === 2)}>
          <p>Score {match.scores[0]} : {match.scores[1]}</p>
          <button className={main} onClick={() => dispatch({ type: 'rematch' })}>Play again</button>
          <a className={btn} href="/">Main menu</a>
        </Modal>
      )}
      {paused && !match.done && (
        <Modal title="Paused" color="#8B5CF6">
          <button className={main} onClick={() => setPaused(false)}>Resume</button>
          <button className={btn} onClick={() => { dispatch({ type: 'restart' }); setPaused(false); }}>Restart match</button>
          <a className={btn} href="/settings">Settings (leaves the match)</a>
          <a className={btn} href="/">Main menu</a>
        </Modal>
      )}
      <p className="mt-2 text-sm" role="status">{notice}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {!match.done && <button className={btn} onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'}</button>}
        <button className={btn} onClick={() => { dispatch({ type: 'restart' }); setPaused(false); }}>Restart</button>
        <a className={btn} href="/">Main menu</a>
      </div>
    </main>
  );
}
