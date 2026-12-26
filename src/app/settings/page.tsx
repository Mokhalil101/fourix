'use client';
import { useEffect, useState } from 'react';
import Shell, { btn, card } from '../../components/ui/Shell';
import { read, readConfig, write, type Config } from '../../lib/storage';

export default function SettingsPage() {
  const [cfg, setCfg] = useState<Config | null>(null);
  const [binding, setBinding] = useState<[number, number] | null>(null);
  useEffect(() => setCfg(readConfig()), []);
  const update = (change: Partial<Config>) => {
    setCfg((c) => ({ ...c!, ...change }));
    write('fx-cfg', { ...read('fx-cfg', {}), ...change });
  };
  useEffect(() => {
    if (!binding || !cfg) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.key !== 'Escape') {
        const keys = cfg.keys.map((k) => [...k]);
        keys[binding[0]][binding[1]] = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        update({ keys });
      }
      setBinding(null);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [binding, cfg]);
  const [mapping, setMapping] = useState('');
  useEffect(() => {
    if (!mapping || !cfg) return;
    let frame = 0, ready = false;
    const poll = () => {
      const down = [...(navigator.getGamepads?.() ?? [])].flatMap((g) => g?.buttons.map((b, i) => (b.pressed ? i : -1)).filter((i) => i >= 0) ?? []);
      if (!down.length) ready = true;
      else if (ready) {
        update(mapping === 'drop' ? { drop: down[0] } : { pad: { ...cfg.pad, [mapping]: down[0] } });
        return setMapping('');
      }
      frame = requestAnimationFrame(poll);
    };
    poll();
    return () => cancelAnimationFrame(frame);
  }, [mapping, cfg]);
  if (!cfg) return null;
  const toggle = (label: string, key: 'sound' | 'music' | 'anim') => (
    <button role="switch" aria-checked={cfg[key]} className={`${btn} flex items-center justify-between`} onClick={() => update({ [key]: !cfg[key] })}>
      <span>{label}: {cfg[key] ? 'on' : 'off'}</span>
      <span aria-hidden className={`flex h-6 w-11 rounded-full p-0.5 ${cfg[key] ? 'justify-end bg-[#22D3EE]' : 'justify-start bg-[#090912]'}`}><i className="h-5 w-5 rounded-full bg-white" /></span>
    </button>
  );
  const group = `${card} flex flex-col gap-2`;
  return (
    <Shell title="Settings">
      <section className={group}><h2 className="font-bold">Audio</h2>
        {toggle('Sound', 'sound')}{toggle('Music', 'music')}
        <label className="flex items-center gap-3">Volume <input className="flex-1 accent-[#22D3EE]" type="range" min={0} max={100} value={cfg.volume} onChange={(e) => update({ volume: Number(e.target.value) })} /> {cfg.volume}%</label>
      </section>
      <section className={group}><h2 className="font-bold">Gameplay</h2>{toggle('Animations', 'anim')}</section>
      <section className={group}><h2 className="font-bold">Keyboard</h2>
        {cfg.keys.map((keys, p) => (
          <div key={p} className="grid grid-cols-3 gap-2">
            {keys.map((key, j) => (
              <button key={j} className={`${btn} text-sm`} style={{ borderColor: p ? '#FACC15' : '#FF3D81' }} onClick={() => setBinding([p, j])}>
                P{p + 1} {['left', 'right', 'drop'][j]}<b className="block">{binding?.[0] === p && binding[1] === j ? 'press…' : key === ' ' ? 'Space' : key.replace('Arrow', '')}</b>
              </button>
            ))}
          </div>
        ))}
      </section>
      <section className={group}><h2 className="font-bold">Controller</h2>
        {(['drop', 'left', 'right', 'back', 'pause'] as const).map((k) => (
          <button key={k} className={`${btn} text-sm`} onClick={() => setMapping(k)}>Controller {k}: {mapping === k ? 'press a button…' : `button ${k === 'drop' ? cfg.drop : cfg.pad[k]}`}</button>
        ))}
      </section>
      <button className={btn} onClick={() => update({ sound: true, music: false, anim: true, volume: 60, drop: 0, pad: { left: 14, right: 15, back: 1, pause: 9 }, keys: [['a', 'd', 's'], ['ArrowLeft', 'ArrowRight', 'ArrowDown']] })}>Reset to defaults</button>
    </Shell>
  );
}
