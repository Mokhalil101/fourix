'use client';
import { useEffect, useState } from 'react';
import Shell, { btn, card } from '../../components/ui/Shell';
import { remoteResults } from '../../lib/account';
import { read, write, type Result } from '../../lib/storage';

const filters = ['all', 'ai', 'local', 'online'];
const levels = [['easy', '#22D3EE'], ['medium', '#8B5CF6'], ['hard', '#FACC15'], ['impossible', '#FF3D81']];

export default function Statistics() {
  const [all, setAll] = useState<Result[]>([]);
  const [filter, setFilter] = useState('all');
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { setAll(read<Result[]>('fx-hist', [])); void remoteResults().then((r) => { if (r) setAll(r); }); }, []);
  const list = all.filter((h) => filter === 'all' || h.mode === filter);
  const ai = all.filter((h) => h.mode === 'ai');
  const rate = (l: Result[]) => (l.length ? Math.round((l.filter((h) => h.w === 1).length / l.length) * 100) : 0);
  return (
    <Shell title="Statistics" color="#8B5CF6">
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#151526] p-1">
        {filters.map((f) => <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)} className={`rounded-lg py-2 capitalize ${f === filter ? 'bg-[#8B5CF6] font-bold' : 'opacity-60'}`}>{f === 'ai' ? 'AI' : f}</button>)}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className={card}><b className="block text-3xl text-[#22D3EE]">{list.length}</b>Matches</div>
        <div className={card}><b className="block text-3xl text-[#FACC15]">{list.filter((h) => !h.w).length}</b>Draws</div>
      </div>
      <section className={card}>
        <h2 className="mb-3 font-bold">Win rate against the AI</h2>
        {levels.map(([level, color]) => {
          const games = ai.filter((h) => h.level === level);
          return (
            <div key={level} className="mb-3 text-left text-sm">
              <p className="flex justify-between capitalize"><span>{level} ({games.length})</span><b style={{ color }}>{rate(games)}%</b></p>
              <div className="h-2 rounded-full bg-[#090912]"><div className="h-2 rounded-full transition-all duration-700" style={{ width: `${rate(games)}%`, background: color, boxShadow: `0 0 10px ${color}` }} /></div>
            </div>
          );
        })}
      </section>
      <section className={card}>
        <h2 className="mb-2 font-bold">Recent matches</h2>
        {list.slice(0, 8).map((h) => <p key={h.at} className="mb-1 flex justify-between gap-2 rounded-lg bg-[#090912] px-3 py-2 text-sm"><span>{h.names[0]} vs {h.names[1]}</span><b className="text-[#22D3EE]">{h.w ? `${h.names[h.w - 1]} won` : 'Draw'}</b></p>)}
        {!list.length && <a href="/" className="text-[#22D3EE]">No matches yet. Pick a mode and play →</a>}
      </section>
      <button className={btn} onClick={() => { if (!confirm) return setConfirm(true); write('fx-hist', []); setAll([]); setConfirm(false); }}>{confirm ? 'Press again to delete device history' : 'Clear device history'}</button>
    </Shell>
  );
}
