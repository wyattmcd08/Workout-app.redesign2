import { motion } from 'framer-motion'

// Animated macro / progress bar.
export default function Bar({ value = 0, max = 100, color = '#7c5cff', height = 10 }) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0))
  return (
    <div
      className="w-full overflow-hidden rounded-full bg-white/8"
      style={{ height }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  )
}
