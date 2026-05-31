import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Dumbbell, HeartPulse, Apple, LineChart, MoreHorizontal } from 'lucide-react'

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/workout', label: 'Workout', icon: Dumbbell },
  { to: '/recovery', label: 'Recovery', icon: HeartPulse },
  { to: '/nutrition', label: 'Nutrition', icon: Apple },
  { to: '/progress', label: 'Progress', icon: LineChart },
  { to: '/more', label: 'More', icon: MoreHorizontal },
]

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 px-3"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)' }}
    >
      <div className="flex items-stretch justify-between rounded-3xl border border-white/10 bg-ink-850/85 px-1.5 py-2 shadow-card backdrop-blur-2xl">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="relative flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-2xl bg-white/8"
                    transition={{ type: 'spring', damping: 26, stiffness: 320 }}
                  />
                )}
                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.5 : 2}
                  className={
                    'relative z-10 transition-colors ' +
                    (isActive ? 'text-brand-400' : 'text-white/45')
                  }
                />
                <span
                  className={
                    'relative z-10 text-[10px] font-semibold transition-colors ' +
                    (isActive ? 'text-white' : 'text-white/40')
                  }
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
