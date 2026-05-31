import { useEffect, useState, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Timer, Pause, Play, RotateCcw, X } from 'lucide-react'

const PRESETS = [60, 90, 120, 180]

// Floating rest timer that counts down and can be dismissed.
export default function RestTimer({ open, onClose }) {
  const [total, setTotal] = useState(90)
  const [left, setLeft] = useState(90)
  const [running, setRunning] = useState(true)
  const ref = useRef(null)

  useEffect(() => {
    if (open) { setLeft(total); setRunning(true) }
  }, [open]) // eslint-disable-line

  useEffect(() => {
    if (!running || !open) return
    ref.current = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          clearInterval(ref.current)
          if (navigator.vibrate) navigator.vibrate([120, 60, 120])
          return 0
        }
        return l - 1
      })
    }, 1000)
    return () => clearInterval(ref.current)
  }, [running, open])

  const pct = total ? (left / total) * 100 : 0
  const mm = String(Math.floor(left / 60)).padStart(1, '0')
  const ss = String(left % 60).padStart(2, '0')

  const setPreset = (s) => { setTotal(s); setLeft(s); setRunning(true) }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="fixed left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 px-4"
          style={{ bottom: 'calc(var(--nav-h) + env(safe-area-inset-bottom, 0px) + 16px)' }}
        >
          <div className="card-glow overflow-hidden p-4">
            <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full bg-brand-gradient" animate={{ width: `${pct}%` }} transition={{ ease: 'linear' }} />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Timer size={20} className="text-brand-400" />
                <span className="text-3xl font-extrabold tabular-nums">{mm}:{ss}</span>
              </div>
              <div className="flex items-center gap-2">
                <IconBtn onClick={() => setRunning((r) => !r)}>{running ? <Pause size={18} /> : <Play size={18} />}</IconBtn>
                <IconBtn onClick={() => { setLeft(total); setRunning(true) }}><RotateCcw size={18} /></IconBtn>
                <IconBtn onClick={onClose}><X size={18} /></IconBtn>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              {PRESETS.map((s) => (
                <button key={s} onClick={() => setPreset(s)}
                  className={'flex-1 rounded-xl py-2 text-sm font-bold transition ' +
                    (total === s ? 'bg-brand-500 text-white' : 'bg-white/8 text-white/60')}>
                  {s}s
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const IconBtn = ({ children, onClick }) => (
  <button onClick={onClick} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/8 text-white active:scale-90 transition">
    {children}
  </button>
)
