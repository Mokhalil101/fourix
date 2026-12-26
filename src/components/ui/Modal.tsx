'use client';
import type { ReactNode } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { readConfig } from '../../lib/storage';

const colors = ['#FF3D81', '#FACC15', '#22D3EE', '#8B5CF6'];

// Animated dialog for win, draw and pause. It waits for `delay` so the winning line can be seen first.
export default function Modal({ title, color, delay = 0, party = false, children }: { title: string; color: string; delay?: number; party?: boolean; children: ReactNode }) {
  const still = typeof window !== 'undefined' && !readConfig().anim;
  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      <motion.div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-20 grid place-items-center bg-[#090912]/75 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }}>
        {party && !still && Array.from({ length: 60 }, (_, i) => (
          <motion.i key={i} aria-hidden className="pointer-events-none absolute top-0 h-3.5 w-2 motion-reduce:hidden" style={{ left: `${(i * 37) % 100}%`, background: colors[i % 4] }}
            initial={{ y: -30, rotate: 0 }} animate={{ y: '105vh', rotate: 720 }} transition={{ duration: 2.4 + (i % 5) * 0.3, delay: delay + (i % 12) * 0.1, ease: 'linear' }} />
        ))}
        <motion.div className="flex w-full max-w-xs flex-col gap-3 rounded-3xl border-2 bg-[#151526] p-6 text-center" style={{ borderColor: color, boxShadow: `0 0 50px ${color}88` }}
          initial={{ scale: 0.4, y: 80 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.5, delay }}>
          {party && <motion.span aria-hidden className="text-6xl" animate={{ rotate: [0, -12, 12, 0], scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.6 }}>🏆</motion.span>}
          <h2 className="text-3xl font-black" style={{ color }}>{title}</h2>
          {children}
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
