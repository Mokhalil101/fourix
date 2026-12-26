export type Pad = { left: number; right: number; back: number; pause: number };
export type Config = { music: boolean; drop: number; pad: Pad; sound: boolean; anim: boolean; volume: number; keys: string[][] };
export type Result = { mode: string; level?: string; names: string[]; w: number; at: number };
const defaults: Config = { music: false, drop: 0, pad: { left: 14, right: 15, back: 1, pause: 9 }, sound: true, anim: true, volume: 60, keys: [['a', 'd', 's'], ['ArrowLeft', 'ArrowRight', 'ArrowDown']] };
export function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key)!) ?? fallback; } catch { return fallback; }
}
export const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
export const readConfig = (): Config => ({ ...defaults, ...read('fx-cfg', {}) });
export const panel = 'rounded-2xl border border-[#8B5CF6]/60 bg-[#151526] p-4 hover:shadow-[0_0_20px_#8B5CF6]';
