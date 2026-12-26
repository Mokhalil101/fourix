'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Board from '../../components/board/Board';
import Clock from '../../components/ui/Clock';
import { getSession } from '../../lib/account';
import Modal from '../../components/ui/Modal';
import { motion } from 'framer-motion';
import Shell, { btn, card, main } from '../../components/ui/Shell';
import { beep } from '../../lib/sound';
import { panel, read, readConfig, write } from '../../lib/storage';
import { useGamepad } from '../../lib/use-gamepad';

type Room = { code: string; board: number[]; turn: 1 | 2; status: 'waiting' | 'playing' | 'done'; winner: number; line: number[]; names: string[]; scores: [number, number]; rematch: boolean[]; version: number; you: number; token?: string };
type Seat = { code: string; token: string };

async function api(body: object): Promise<Room> {
  const session = await getSession();
  const r = await fetch('/api/game', { method: 'POST', headers: { 'content-type': 'application/json', ...(session && { authorization: `Bearer ${session.access_token}` }) }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Server unavailable. Check your connection and setup.');
  return j;
}

export default function Online() {
  const [seat, setSeat] = useState<Seat | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [name, setName] = useState('Player');
  const [code, setCode] = useState('');
  const [saved, setSaved] = useState<Seat | null>(null);
  const [column, setColumn] = useState(3);
  const [notice, setNotice] = useState('');
  const busy = useRef(false);
  const last = useRef<Room | null>(null);
  useEffect(() => setSaved(read<Seat | null>('fx-room', null)), []);

  // Ignore stale replies; record sounds and history once per change.
  const apply = useCallback((next: Room) => {
    const old = last.current;
    if (old && old.code === next.code && next.version <= old.version) return;
    last.current = next;
    setRoom(next);
    if (old?.status === 'waiting' && next.status === 'playing') beep(523, 784);
    if (old && next.board.some((v, i) => v && !old.board[i])) beep(next.turn === 1 ? 330 : 440);
    if (old && old.status !== 'done' && next.status === 'done') {
      beep(...(next.winner === next.you ? [523, 659, 784] : [392, 294, 196]));
      write('fx-hist', [{ mode: 'online', names: next.names, w: next.winner, at: Date.now() }, ...read<object[]>('fx-hist', [])].slice(0, 500));
    }
  }, []);
  const send = useCallback((body: object) => api(body).then((r) => { apply(r); setNotice(''); }).catch((e) => setNotice(e.message)), [apply]);

  const enter = async (body: object, token?: string) => {
    try {
      const r = await api(body);
      const next = { code: r.code, token: r.token ?? token! };
      write('fx-room', next);
      last.current = null;
      apply(r);
      setSeat(next);
      setNotice('');
    } catch (e) { setNotice((e as Error).message); }
  };

  const you = room?.you;
  useEffect(() => {
    if (!seat || !you) return;
    const refresh = () => send({ action: 'state', ...seat });
    const timer = setInterval(refresh, 4000);
    let stopped = false, close = () => {};
    fetch('/api/game').then((r) => r.json()).then(({ url, key }) => {
      if (stopped || !url) return;
      const client = createClient(url, key);
      const channel = client.channel(`room:${seat.code}`, { config: { presence: { key: String(you) } } });
      channel.on('broadcast', { event: 'u' }, refresh)
        .on('presence', { event: 'leave' }, (p) => { if (p.key !== String(you)) { setNotice('Opponent disconnected'); beep(300, 220); } })
        .subscribe((status) => { if (status === 'SUBSCRIBED') { void channel.track({}); void refresh(); } });
      close = () => void client.removeChannel(channel);
    }).catch(() => {});
    return () => { stopped = true; clearInterval(timer); close(); };
  }, [seat, you, send]);

  const myTurn = room?.status === 'playing' && room.turn === room.you;
  const drop = (col: number) => {
    if (!seat || !myTurn || busy.current) return;
    busy.current = true;
    setColumn(col);
    void send({ action: 'move', ...seat, col }).finally(() => { busy.current = false; });
  };
  useGamepad((a) => { if (a === 'drop') drop(column); else if (a === 'left' || a === 'right') setColumn((c) => (c + (a === 'left' ? 6 : 1)) % 7); });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (/^[1-7]$/.test(e.key)) return drop(Number(e.key) - 1);
      const j = readConfig().keys.flat().indexOf(e.key.length === 1 ? e.key.toLowerCase() : e.key) % 3;
      if (j < 0) return;
      e.preventDefault();
      if (j === 2) { if (!e.repeat) drop(column); } else setColumn((c) => (c + (j ? 1 : 6)) % 7);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const alert = <p role="alert" className="min-h-6 text-[#FACC15]">{notice}</p>;
  const field = 'w-full rounded-xl border border-[#8B5CF6]/60 bg-[#090912] px-4 py-3 text-center outline-none focus:border-[#FACC15]';
  if (!room || !seat) return (
    <Shell title="Online multiplayer" color="#FACC15">
      <input className={field} maxLength={14} aria-label="Your name" value={name} onChange={(e) => setName(e.target.value)} />
      <section className={`${card} flex flex-col gap-3`}><h2 className="font-bold">Host a match</h2>
        <button className={main} onClick={() => enter({ action: 'create', name })}>Create room</button></section>
      <section className={`${card} flex flex-col gap-3`}><h2 className="font-bold">Join a friend</h2>
        <input className={`${field} text-2xl uppercase tracking-[0.4em]`} maxLength={6} aria-label="Room code" placeholder="CODE" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button className={btn} disabled={code.length !== 6} style={{ opacity: code.length === 6 ? 1 : 0.5 }} onClick={() => enter({ action: 'join', name, code })}>Join room</button></section>
      {saved && <button className={btn} onClick={() => enter({ action: 'state', ...saved }, saved.token)}>Return to my last match</button>}
      {alert}
    </Shell>
  );

  if (room.status === 'waiting') return (
    <main className="mx-auto flex max-w-sm flex-col gap-3 p-4 text-center">
      <h1 data-testid="code" className="text-5xl font-black tracking-widest text-[#22D3EE]">{room.code}</h1>
      <div aria-hidden className="flex justify-center gap-3">{['#FF3D81', '#FACC15', '#FF3D81', '#FACC15'].map((c, i) => <motion.i key={i} className="h-6 w-6 rounded-full" style={{ background: c, boxShadow: `0 0 18px ${c}` }} animate={{ y: [0, -18, 0] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }} />)}</div>
      <p className="animate-pulse">Waiting for your opponent…</p>
      <button className={panel} onClick={() => navigator.clipboard.writeText(room.code).then(() => setNotice('Code copied'))}>Copy code</button>
      {alert}
      <a href="/">Cancel</a>
    </main>
  );

  const done = room.status === 'done';
  const status = done ? (!room.winner ? 'It’s a draw' : room.winner === room.you ? 'You win 🏆' : 'You lose') : myTurn ? 'Your turn' : `${room.names[room.turn - 1]}’s turn`;
  return (
    <main className="mx-auto w-full max-w-[max(300px,min(36rem,calc(100dvh-19rem)))] p-4 text-center">
      <img src="/logo.svg" alt="FOURIX logo" width={44} height={44} className="mx-auto mb-2 rounded-lg" />
      <p className="mb-1"><span className="text-[#FF3D81]">{room.names[0]}: {room.scores[0]}</span>{' / '}<span className="text-[#FACC15]">{room.names[1]}: {room.scores[1]}</span></p>
      <p className="my-2 text-lg" aria-live="polite">{status}</p>
      <Clock running={!done} reset={!room.board.some(Boolean)} />
      <Board match={{ board: room.board, turn: room.turn, starter: 1, selected: column, line: room.line, winner: room.winner, done, scores: room.scores }} onSelect={setColumn} onDrop={drop} />
      {alert}
      {done && (
        <Modal title={status.replace(' 🏆', '')} color={!room.winner ? '#22D3EE' : room.winner === 1 ? '#FF3D81' : '#FACC15'} delay={0.9} party={room.winner === room.you}>
          <p>Score {room.scores[0]} : {room.scores[1]}</p>
          <button className={main} disabled={room.rematch[room.you - 1]} onClick={() => send({ action: 'rematch', ...seat })}>{room.rematch[room.you - 1] ? 'Waiting for opponent…' : 'Rematch'}</button>
          <a className={btn} href="/">Main menu</a>
        </Modal>
      )}
      <div className="flex justify-center gap-2">
        <a className={panel} href="/">Leave match</a>
      </div>
    </main>
  );
}
