import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TrendingUp, Syringe, Settings, ChevronRight, Flame, Trophy, Dumbbell } from 'lucide-react'
import Page from '../components/layout/Page'
import Header from '../components/ui/Header'
import { useStore } from '../store/useStore'
import { workoutStreak, bestE1rm } from '../store/selectors'

const ITEMS = [
  { to: '/overload', label: 'Progressive Overload', desc: 'Strength trends, PRs & volume', icon: TrendingUp, color: '#7c5cff' },
  { to: '/peptides', label: 'Peptides', desc: 'Reconstitution, dosing & schedule', icon: Syringe, color: '#39e6ff' },
  { to: '/settings', label: 'Profile & Settings', desc: 'Goals, targets & data', icon: Settings, color: '#c6ff4a' },
]

export default function More() {
  const nav = useNavigate()
  const { profile, history, consistency } = useStore()
  const streak = Math.max(profile.streak || 0, workoutStreak(consistency))

  return (
    <Page>
      <Header eyebrow="Menu" title="More" />

      {/* profile card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card-glow mb-5 flex items-center gap-4 p-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-gradient text-2xl font-extrabold text-ink-950">
          {profile.name?.[0] || 'D'}
        </div>
        <div className="flex-1">
          <p className="text-xl font-extrabold">{profile.name}</p>
          <p className="text-sm capitalize text-white/45">{profile.goal} · {profile.activity}</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        <Quick icon={Flame} label="Streak" value={streak} color="text-accent-orange" />
        <Quick icon={Dumbbell} label="Sessions" value={history.length} color="text-brand-400" />
        <Quick icon={Trophy} label="Bench PR" value={bestE1rm(history, 'bench_press')} color="text-accent-lime" />
      </div>

      <div className="space-y-3">
        {ITEMS.map(({ to, label, desc, icon: Icon, color }, i) => (
          <motion.button key={to} onClick={() => nav(to)}
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
            className="card flex w-full items-center gap-4 p-4 text-left active:scale-[0.98]">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: color + '22', color }}>
              <Icon size={22} />
            </span>
            <div className="flex-1">
              <p className="font-bold">{label}</p>
              <p className="text-xs text-white/40">{desc}</p>
            </div>
            <ChevronRight size={18} className="text-white/30" />
          </motion.button>
        ))}
      </div>

      <p className="mt-6 text-center text-xs text-white/25">Dialed Dawg · v1.0 · Offline-first PWA</p>
    </Page>
  )
}

const Quick = ({ icon: Icon, label, value, color }) => (
  <div className="card p-3 text-center">
    <Icon size={18} className={'mx-auto mb-1 ' + color} />
    <p className="text-xl font-extrabold">{value}</p>
    <p className="text-[10px] text-white/40">{label}</p>
  </div>
)
