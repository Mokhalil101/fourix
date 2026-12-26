'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { readConfig } from '../../lib/storage';
import { useGamepad } from '../../lib/use-gamepad';

// Background music (generated, no audio files) and controller navigation on menu screens.
export default function Extras() {
  const path = usePathname();
  useEffect(() => {
    let audio: AudioContext | undefined, step = 0;
    const unlock = () => { audio ??= new AudioContext(); void audio.resume(); };
    addEventListener('pointerdown', unlock);
    addEventListener('keydown', unlock);
    const timer = setInterval(() => {
      const cfg = readConfig();
      if (!audio || !cfg.music || !cfg.volume || document.hidden) return;
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.frequency.value = [110, 165, 220, 165, 98, 147, 196, 147][step++ % 8];
      g.gain.setValueAtTime(cfg.volume / 900, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + 0.4);
    }, 400);
    return () => { clearInterval(timer); removeEventListener('pointerdown', unlock); removeEventListener('keydown', unlock); void audio?.close(); };
  }, []);
  useGamepad((action) => {
    if (!['/', '/menu', '/statistics', '/settings', '/profile'].includes(path) || document.body.textContent?.includes('press a button…')) return;
    const items = [...document.querySelectorAll<HTMLElement>('main a, main button')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (action === 'up' || action === 'down') items[i < 0 ? 0 : (i + (action === 'up' ? -1 : 1) + items.length) % items.length]?.focus();
    if (action === 'drop') items[i]?.click();
    if (action === 'back' && path !== '/') location.href = '/';
  });
  return null;
}
