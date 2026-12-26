'use client';
import { motion } from 'framer-motion';
// Fade between pages. Opacity only, so fixed elements inside keep their position.
export default function Template({ children }: { children: React.ReactNode }) {
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>{children}</motion.div>;
}
