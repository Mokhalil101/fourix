import { useEffect, useRef } from 'react';
import { readConfig } from './storage';
type Action = 'drop' | 'left' | 'right' | 'up' | 'down' | 'back' | 'pause';
// Calls onPress once per new press. The loop never restarts, so held buttons never repeat.
export function useGamepad(onPress: (action: Action) => void) {
  const handler = useRef(onPress);
  handler.current = onPress;
  useEffect(() => {
    let frame = 0;
    const cfg = readConfig();
    const held: Record<string, boolean> = {};
    const poll = () => {
      for (const pad of navigator.getGamepads?.() ?? []) {
        if (!pad) continue;
        const b = (i: number) => !!pad.buttons[i]?.pressed;
        const now: Record<Action, boolean> = { drop: b(cfg.drop), back: b(cfg.pad.back), pause: b(cfg.pad.pause), up: b(12) || pad.axes[1] < -0.6, down: b(13) || pad.axes[1] > 0.6, left: b(cfg.pad.left) || pad.axes[0] < -0.6, right: b(cfg.pad.right) || pad.axes[0] > 0.6 };
        for (const action of Object.keys(now) as Action[]) {
          if (now[action] && held[pad.index + action] === false) handler.current(action);
          held[pad.index + action] = now[action];
        }
      }
      frame = requestAnimationFrame(poll);
    };
    poll();
    return () => cancelAnimationFrame(frame);
  }, []);
}
