'use client';
import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import type { Session } from '@supabase/supabase-js';
import { getClient, remoteResults } from '../../lib/account';
import { read, readConfig, write, type Result } from '../../lib/storage';

const card = 'rounded-2xl border border-[#8B5CF6]/50 bg-[#151526]/90 p-4';
const field = 'w-full rounded-xl border border-[#8B5CF6]/60 bg-[#090912] px-4 py-3 outline-none focus:border-[#22D3EE] focus:shadow-[0_0_14px_#22D3EE66]';
const main = 'rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] px-4 py-3 font-bold text-[#090912] disabled:opacity-40';
const avatars = ['🎮', '🚀', '👾', '🦊', '🐉', '⚡'];
type Totals = { total_matches: number; wins: number; losses: number; draws: number; win_rate: number };

export default function Profile() {
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [avatar, setAvatar] = useState('🎮');
  const [name, setName] = useState('Guest');
  const [totals, setTotals] = useState<Totals>({ total_matches: 0, wins: 0, losses: 0, draws: 0, win_rate: 0 });
  const [recent, setRecent] = useState<Result[]>([]);
  const [signUp, setSignUp] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [notice, setNotice] = useState('');
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(!readConfig().anim);
    let stop = () => {};
    getClient().then((c) => {
      setReady(true);
      if (!c) return;
      setOnline(true);
      const { data } = c.auth.onAuthStateChange((_, s) => setSession(s));
      stop = () => data.subscription.unsubscribe();
    });
    return () => stop();
  }, []);

  useEffect(() => {
    if (!session) {
      // Guests: avatar, name and AI results stay on this device.
      const all = read<Result[]>('fx-hist', []), ai = all.filter((h) => h.mode === 'ai');
      const count = (w: number) => ai.filter((h) => h.w === w).length;
      setTotals({ total_matches: all.length, wins: count(1), losses: count(2), draws: count(0), win_rate: ai.length ? Math.round((count(1) / ai.length) * 100) : 0 });
      setRecent(all.slice(0, 5));
      const guest = read('fx-guest', { name: 'Guest', avatar: '🎮' });
      setName(guest.name); setAvatar(guest.avatar);
      return;
    }
    getClient().then(async (c) => {
      const [p, s, r] = await Promise.all([
        c!.from('profiles').select('username,avatar').eq('id', session.user.id).maybeSingle(),
        c!.from('player_statistics').select('*').maybeSingle(),
        remoteResults(),
      ]);
      setName(p.data?.username ?? 'Player'); setAvatar(p.data?.avatar ?? '🎮');
      setTotals(s.data ?? { total_matches: 0, wins: 0, losses: 0, draws: 0, win_rate: 0 });
      setRecent((r ?? []).slice(0, 5));
    });
  }, [session]);

  const save = async (nextName: string, nextAvatar: string) => {
    setName(nextName); setAvatar(nextAvatar);
    if (!session) return write('fx-guest', { name: nextName, avatar: nextAvatar });
    const { error } = await (await getClient())!.from('profiles').update({ username: nextName.trim() || 'Player', avatar: nextAvatar }).eq('id', session.user.id);
    setNotice(error ? error.message : 'Saved');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = await getClient();
    if (!c) return;
    const { email, password, username } = form;
    const { data, error } = signUp
      ? await c.auth.signUp({ email, password, options: { data: { username: username || 'Player' } } })
      : await c.auth.signInWithPassword({ email, password });
    setNotice(error ? error.message : signUp && !data.session ? 'Check your email to confirm the account.' : '');
  };

  const rise = (i: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.1 } });
  const rate = Number(totals.win_rate);

  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4 text-center">
        <a href="/" className="self-start text-[#22D3EE]">← Menu</a>
        <motion.section {...rise(0)} className={card}>
          <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring' }}
            className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-[conic-gradient(#8B5CF6,#22D3EE,#FF3D81,#FACC15,#8B5CF6)] p-1 shadow-[0_0_30px_#8B5CF6]">
            <span className="grid h-full w-full place-items-center rounded-full bg-[#151526] text-6xl">{avatar}</span>
          </motion.div>
          <input aria-label="Display name" maxLength={14} value={name} onChange={(e) => setName(e.target.value)} onBlur={() => save(name, avatar)}
            className="mt-3 w-full bg-transparent text-center text-2xl font-black outline-none focus:text-[#22D3EE]" />
          <p className="text-xs opacity-60">{session ? session.user.email : 'Guest: saved on this device'} · tap the name to edit</p>
          <div className="mt-3 flex justify-center gap-2">
            {avatars.map((a) => <motion.button key={a} aria-label={`Avatar ${a}`} aria-pressed={a === avatar} whileHover={{ y: -4 }} whileTap={{ scale: 0.9 }} onClick={() => save(name, a)}
              className={`h-11 w-11 rounded-xl bg-[#090912] text-xl ${a === avatar ? 'ring-2 ring-[#22D3EE] shadow-[0_0_14px_#22D3EE]' : ''}`}>{a}</motion.button>)}
          </div>
        </motion.section>

        <motion.section {...rise(1)} className={`${card} flex items-center gap-4`}>
          <div role="img" aria-label={`Win rate ${rate}%`} className="grid h-28 w-28 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#22D3EE ${rate}%, #090912 0)` }}>
            <span className="grid h-22 w-22 place-items-center rounded-full bg-[#151526]"><span><b className="block text-2xl">{rate}%</b><small className="opacity-60">{session ? 'win rate' : 'vs AI'}</small></span></span>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2">
            {([['Matches', totals.total_matches, '#8B5CF6'], ['Wins', totals.wins, '#22D3EE'], ['Losses', totals.losses, '#FF3D81'], ['Draws', totals.draws, '#FACC15']] as const).map(([label, value, color]) =>
              <div key={label} className="rounded-xl bg-[#090912] p-2"><b className="block text-2xl" style={{ color }}>{value}</b><small>{label}</small></div>)}
          </div>
        </motion.section>

        <motion.section {...rise(2)} className={card}>
          <h2 className="mb-2 font-bold">Recent matches</h2>
          {recent.map((h) => <p key={h.at} className="mb-1 flex justify-between gap-2 rounded-lg bg-[#090912] px-3 py-2 text-sm"><span>{h.names[0]} vs {h.names[1]}</span><b className="text-[#22D3EE]">{h.w ? `${h.names[h.w - 1]} won` : 'Draw'}</b></p>)}
          {!recent.length && <a href="/play?mode=ai" className="text-[#22D3EE]">No matches yet. Play your first one →</a>}
        </motion.section>

        <motion.section {...rise(3)} className={`${card} flex flex-col gap-3`}>
          {session ? <button className={main} onClick={async () => (await getClient())?.auth.signOut()}>Log out</button> : (
            <form onSubmit={submit} className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#090912] p-1">
                {[false, true].map((v) => <button type="button" key={String(v)} onClick={() => setSignUp(v)} className={`rounded-lg py-2 ${signUp === v ? 'bg-[#8B5CF6] font-bold' : 'opacity-60'}`}>{v ? 'Sign up' : 'Log in'}</button>)}
              </div>
              {(signUp ? (['username', 'email', 'password'] as const) : (['email', 'password'] as const)).map((k) =>
                <input key={k} className={field} type={k === 'username' ? 'text' : k} required minLength={k === 'password' ? 6 : undefined} aria-label={k} placeholder={k} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />)}
              <button className={main} disabled={!online}>{signUp ? 'Create account' : 'Log in'}</button>
              {ready && !online && <p className="text-sm opacity-70">Accounts start working after Supabase is connected. You can keep playing as a guest.</p>}
            </form>
          )}
          <p role="status" className="text-[#FACC15]">{notice}</p>
        </motion.section>
      </main>
    </MotionConfig>
  );
}
