'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { readConfig } from '../../lib/storage';

export const card = 'rounded-2xl border border-[#8B5CF6]/50 bg-[#151526]/90 p-4';
export const btn = 'rounded-xl border border-[#8B5CF6]/70 bg-[#151526] px-4 py-3 transition hover:-translate-y-0.5 hover:shadow-[0_0_18px_#8B5CF6]';
export const main = 'rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] px-4 py-3 font-bold text-[#090912] transition hover:shadow-[0_0_22px_#22D3EE]';

// Shared frame for every screen opened from the menu.
export default function Shell({ title, color = '#22D3EE', children }: { title: string; color?: string; children: ReactNode }) {
  const [still, setStill] = useState(false);
  useEffect(() => setStill(!readConfig().anim), []);
  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4 text-center">
        <a href="/" className="self-start" style={{ color }}>← Menu</a>
        <img src="/logo.svg" alt="FOURIX logo" width={56} height={56} className="mx-auto -mt-6 rounded-xl" />
        <motion.h1 initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-black" style={{ textShadow: `0 0 22px ${color}` }}>{title}</motion.h1>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col gap-4">{children}</motion.div>
      </main>
    </MotionConfig>
  );
}
