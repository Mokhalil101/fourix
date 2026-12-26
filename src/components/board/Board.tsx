'use client';
import { motion, MotionConfig } from 'framer-motion';
import type { Match } from '../../engine/match';

const disc = ['', 'bg-[#FF3D81] shadow-[0_0_16px_#FF3D81]', 'bg-[#FACC15] shadow-[0_0_16px_#FACC15]'];

export default function Board({ match, onSelect, onDrop }: { match: Match; onSelect: (c: number) => void; onDrop: (c: number) => void }) {
  return (
    <MotionConfig reducedMotion={typeof window !== 'undefined' && localStorage.getItem('fx-cfg')?.includes('"anim":false') ? 'always' : 'user'}>
      <motion.div initial={{ opacity: 0, scale: 0.8, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.35 }}>
      <div className="grid grid-cols-7 gap-1 px-3" aria-hidden>
        {Array.from({ length: 7 }, (_, c) => (
          <div key={c} className={`aspect-square rounded-full ${!match.done && c === match.selected ? `fx-disc ${disc[match.turn]}` : ''}`} />
        ))}
      </div>
      <div className="fx-board mt-4 grid grid-cols-7 gap-1 rounded-2xl border-2 border-[#22D3EE] p-2 sm:gap-2 sm:p-3">
        {match.board.map((v, i) => (
          <button key={i} type="button" aria-label={`Column ${(i % 7) + 1}, row ${Math.floor(i / 7) + 1}`}
            onMouseEnter={() => onSelect(i % 7)} onClick={() => onDrop(i % 7)}
            className={`aspect-square fx-cell rounded-full bg-[#090912] ring-1 ${i % 7 === match.selected ? 'fx-selected' : 'ring-[#8B5CF6]/50'}`}>
            {v > 0 && (
              <motion.span
                initial={{ y: `-${(Math.floor(i / 7) + 1) * 115}%` }}
                animate={{ y: 0, scale: match.line.includes(i) ? [1, 1.12, 1] : 1 }}
                transition={{ y: { type: 'tween', ease: 'easeIn', duration: 0.35 }, scale: { repeat: Infinity, duration: 0.8 } }}
                className={`fx-disc block h-full w-full rounded-full ${disc[v]} ${match.line.includes(i) ? 'outline outline-4 outline-white' : ''}`}
              />
            )}
          </button>
        ))}
      </div>
      </motion.div>
    </MotionConfig>
  );
}
