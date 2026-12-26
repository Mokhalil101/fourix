'use client';
import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { BarChart3, ChevronRight, Cpu, Gamepad2, Globe, Settings, User } from 'lucide-react';
import { readConfig } from '../../lib/storage';

const modes = [
  { href: '/play?mode=ai', Icon: Cpu, title: 'Single player', text: 'Challenge the AI on four levels', color: '#22D3EE' },
  { href: '/play?mode=local', Icon: Gamepad2, title: 'Local multiplayer', text: 'Two players on this device', color: '#FF3D81' },
  { href: '/online', Icon: Globe, title: 'Online multiplayer', text: 'Play a friend with a room code', color: '#FACC15' },
];
const links = [
  { href: '/statistics', Icon: BarChart3, title: 'Statistics' },
  { href: '/profile', Icon: User, title: 'Profile' },
  { href: '/settings', Icon: Settings, title: 'Settings' },
];
// Fixed values, so the server and the browser render the same discs.
const rain = [6, 17, 29, 71, 83, 93].map((left, i) => ({ left, size: 18 + ((i * 7) % 22), delay: i * 1.1, time: 7 + (i % 3) * 2, color: i % 2 ? '#FACC15' : '#FF3D81' }));

export default function Menu() {
  const [still, setStill] = useState(false);
  useEffect(() => setStill(!readConfig().anim), []);
  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      {!still && (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden">
          {rain.map((d) => (
            <motion.span key={d.left} className="absolute top-0 rounded-full opacity-30" style={{ left: `${d.left}%`, width: d.size, height: d.size, background: d.color, boxShadow: `0 0 20px ${d.color}` }}
              initial={{ y: -60 }} animate={{ y: '105vh' }} transition={{ duration: d.time, delay: d.delay, repeat: Infinity, ease: 'easeIn' }} />
          ))}
        </div>
      )}
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center overflow-x-clip p-4">
        <motion.img src="/logo.svg" alt="FOURIX logo" width={88} height={88} className="mx-auto mb-2 rounded-2xl" initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0, filter: ['drop-shadow(0 0 8px #8B5CF6)', 'drop-shadow(0 0 22px #22D3EE)', 'drop-shadow(0 0 8px #8B5CF6)'] }}
          transition={{ type: 'spring', filter: { type: 'tween', duration: 2.4, repeat: Infinity } }} />
        <h1 aria-label="FOURIX" className="flex justify-center text-6xl font-black sm:text-7xl">
          {[...'FOURIX'].map((letter, i) => (
            <motion.span key={i} aria-hidden initial={{ y: -90, opacity: 0 }} transition={{ type: 'spring', bounce: 0.55, delay: i * 0.09, textShadow: { type: 'tween', duration: 2.4, repeat: Infinity, ease: 'easeInOut' } }}
              animate={{ y: 0, opacity: 1, textShadow: ['0 0 12px #8B5CF6', '0 0 34px #22D3EE', '0 0 12px #8B5CF6'] }}>{letter}</motion.span>
          ))}
        </h1>
        <motion.p className="mt-2 text-center text-sm tracking-[0.3em] text-[#22D3EE]" initial={{ opacity: 0, letterSpacing: '0.8em' }} animate={{ opacity: 1, letterSpacing: '0.3em' }} transition={{ delay: 0.6, duration: 0.8 }}>CONNECT. THINK. WIN.</motion.p>
        <div aria-hidden className="my-4 flex justify-center gap-3">
          {['#FF3D81', '#FACC15', '#FF3D81', '#FACC15'].map((color, i) => (
            <motion.span key={i} className="h-6 w-6 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${color} 45%)`, boxShadow: `0 0 18px ${color}` }}
              animate={{ y: [0, -12, 0] }} transition={{ duration: 1.4, delay: i * 0.18, repeat: Infinity, ease: 'easeInOut' }} />
          ))}
        </div>
        {modes.map(({ href, Icon, title, text, color }, i) => (
          <motion.a key={href} href={href} className="group relative mb-3 flex items-center gap-4 overflow-hidden rounded-2xl border bg-[#151526]/90 p-4 outline-none focus-visible:ring-2 focus-visible:ring-white"
            style={{ borderColor: `${color}66` }} initial={{ opacity: 0, x: i % 2 ? 60 : -60 }} animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', delay: 0.7 + i * 0.12 }} whileHover={{ scale: 1.04, boxShadow: `0 0 28px ${color}88` }} whileFocus={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <span aria-hidden className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/10 transition-all duration-700 group-hover:left-[130%]" />
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl" style={{ background: `${color}1f`, boxShadow: `inset 0 0 14px ${color}55` }}><Icon size={30} color={color} aria-hidden /></span>
            <span className="flex-1"><b className="block text-lg">{title}</b><small className="opacity-70">{text}</small></span>
            <ChevronRight color={color} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </motion.a>
        ))}
        <div className="mt-2 grid grid-cols-3 gap-3">
          {links.map(({ href, Icon, title }, i) => (
            <motion.a key={href} href={href} className="flex flex-col items-center gap-1 rounded-2xl border border-[#8B5CF6]/50 bg-[#151526]/90 p-3 text-sm"
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 + i * 0.08 }} whileHover={{ y: -5, boxShadow: '0 0 22px #8B5CF6' }} whileTap={{ scale: 0.95 }}>
              <Icon size={24} color="#8B5CF6" aria-hidden />{title}
            </motion.a>
          ))}
        </div>
      </main>
    </MotionConfig>
  );
}
