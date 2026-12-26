'use client';
import { useEffect, useState } from 'react';
// Starts with the first move, stands still while paused or finished.
export default function Clock({ running, reset }: { running: boolean; reset: boolean }) {
  const [s, setS] = useState(0);
  useEffect(() => { if (reset) setS(0); }, [reset]);
  useEffect(() => {
    if (!running || reset) return;
    const timer = setInterval(() => setS((v) => v + 1), 1000);
    return () => clearInterval(timer);
  }, [running, reset]);
  return <p role="timer" className="mb-2 text-[#22D3EE]">{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</p>;
}
