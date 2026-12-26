import { readConfig } from './storage';

let audio: AudioContext | undefined;
export function beep(...tones: number[]) {
  const cfg = readConfig();
  if (!cfg.sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    tones.forEach((hz, i) => {
      const o = audio!.createOscillator(), g = audio!.createGain(), t = audio!.currentTime + i * 0.1;
      o.frequency.value = hz;
      g.gain.setValueAtTime(cfg.volume / 400 + 0.001, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g).connect(audio!.destination);
      o.start(t); o.stop(t + 0.16);
    });
  } catch {}
}

