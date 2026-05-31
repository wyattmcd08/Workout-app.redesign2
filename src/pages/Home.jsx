import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Flame, Play, TrendingDown, TrendingUp, Dumbbell, HeartPulse, ChevronRight,
} from 'lucide-react'
import Page from '../components/layout/Page'
import Ring from '../components/ui/Ring'
import Bar from '../components/ui/Bar'
import { useStore } from '../store/useStore'
import { dayTotals, workoutStreak } from '../store/selectors'
import { computeFatigue, bodyReadiness, fatigueColor } from '../lib/fatigue'
import { DOW } from '../lib/utils'
import { MUSCLES } from '../data/exercises'

const fade = (i = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] },
})

export default function Home() {
  const nav = useNavigate()
  const { profile, nutritionTargets, foodLog, history, consistency, splits, bodyLog } = useStore()

  const totals = dayTotals(foodLog)
  const remaining = Math.max(0, nutritionTargets.calories - totals.cal)
  const streak = Math.max(profile.streak || 0, workoutStreak(consistency))

  const fatigue = computeFatigue(history)
  const readiness = bodyReadiness(fatigue)

  // Today's planned workout from the active split
  const active = splits.find((s) => s.active) || splits[0]
  const dow = new Date().getDay()
  const planned = active?.days.find((d) => d.dow === dow)

  // Weight trend
  const sorted = [...bodyLog].sort((a, b) => a.date - b.date)
  const latest = sorted[sorted.length - 1]
  const prev = sorted[sorted.length - 4] || sorted[0]
  const weightDelta = latest && prev ? (latest.weightLb - prev.weightLb) : 0

  // top fatigued muscles
  const topFatigued = [...MUSCLES]
    .map((m) => ({ ...m, f: fatigue[m.id] }))
    .sort((a, b) => b.f - a.f)
    .slice(0, 3)

  return (
    <Page>
      <motion.div {...fade(0)} className="flex items-center justify-between pt-2 pb-4">
        <div>
          <p className="text-white/40 text-sm font-medium">{DOW[dow]} · Let's get dialed</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Hey {profile.name} 👋
          </h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-accent-orange/15 px-3 py-1.5">
          <Flame size={16} className="text-accent-orange" />
          <span className="font-bold text-accent-orange">{streak}</span>
        </div>
      </motion.div>

      {/* Calories hero card */}
      <motion.div {...fade(1)} className="card-glow p-5 mb-4">
        <div className="flex items-center gap-5">
          <Ring value={totals.cal} max={nutritionTargets.calories} size={132} stroke={13} gradientId="cal-ring">
            <span className="text-3xl font-extrabold leading-none">{remaining}</span>
            <span className="text-[11px] font-semibold text-white/45 mt-1">REMAINING</span>
          </Ring>
          <div className="flex-1 space-y-3">
            <MacroLine label="Protein" v={totals.protein} t={nutritionTargets.protein} color="#7c5cff" unit="g" />
            <MacroLine label="Carbs" v={totals.carbs} t={nutritionTargets.carbs} color="#39e6ff" unit="g" />
            <MacroLine label="Fat" v={totals.fat} t={nutritionTargets.fat} color="#ff7a45" unit="g" />
          </div>
        </div>
        <button onClick={() => nav('/nutrition')} className="mt-4 flex w-full items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm font-semibold active:scale-[0.98] transition">
          <span className="text-white/70">{totals.cal} / {nutritionTargets.calories} kcal logged</span>
          <ChevronRight size={18} className="text-white/40" />
        </button>
      </motion.div>

      {/* Quick start */}
      <motion.button
        {...fade(2)}
        onClick={() => nav('/workout')}
        className="card relative mb-4 flex w-full items-center gap-4 overflow-hidden p-5 text-left active:scale-[0.98] transition"
      >
        <div className="absolute inset-0 bg-brand-gradient opacity-90" />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-black/20 backdrop-blur">
          <Play size={26} className="text-white" fill="white" />
        </div>
        <div className="relative flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-white/70">Today's Session</p>
          <p className="text-xl font-extrabold text-ink-950">
            {planned && planned.label !== 'Rest' ? planned.label + ' Day' : 'Start Workout'}
          </p>
        </div>
        <ChevronRight className="relative text-ink-950" />
      </motion.button>

      <div className="grid grid-cols-2 gap-4">
        {/* Recovery readiness */}
        <motion.button {...fade(3)} onClick={() => nav('/recovery')} className="card p-4 text-left active:scale-[0.98] transition">
          <div className="mb-1 flex items-center gap-1.5 text-white/45">
            <HeartPulse size={15} /><span className="text-xs font-bold uppercase tracking-wider">Recovery</span>
          </div>
          <div className="flex items-end gap-1">
            <span className="text-4xl font-extrabold" style={{ color: fatigueColor(100 - readiness) }}>{readiness}</span>
            <span className="mb-1 text-sm font-semibold text-white/40">%</span>
          </div>
          <p className="text-xs text-white/45">body readiness</p>
          <div className="mt-2 space-y-1">
            {topFatigued.map((m) => (
              <div key={m.id} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: fatigueColor(m.f) }} />
                <span className="text-[11px] text-white/50 truncate">{m.label}</span>
              </div>
            ))}
          </div>
        </motion.button>

        {/* Weight trend */}
        <motion.button {...fade(4)} onClick={() => nav('/progress')} className="card p-4 text-left active:scale-[0.98] transition">
          <div className="mb-1 flex items-center gap-1.5 text-white/45">
            {weightDelta <= 0 ? <TrendingDown size={15} /> : <TrendingUp size={15} />}
            <span className="text-xs font-bold uppercase tracking-wider">Weight</span>
          </div>
          <div className="flex items-end gap-1">
            <span className="text-4xl font-extrabold">{latest ? latest.weightLb.toFixed(1) : '—'}</span>
            <span className="mb-1 text-sm font-semibold text-white/40">lb</span>
          </div>
          <p className={'text-xs font-semibold ' + (weightDelta <= 0 ? 'text-accent-lime' : 'text-accent-orange')}>
            {weightDelta > 0 ? '+' : ''}{weightDelta.toFixed(1)} lb recently
          </p>
          <MiniSpark data={sorted.slice(-8).map((d) => d.weightLb)} />
        </motion.button>
      </div>

      {/* Macro progress full card */}
      <motion.div {...fade(5)} className="card mt-4 p-5">
        <p className="section-title mb-3">Macro Progress</p>
        <div className="grid grid-cols-3 gap-3">
          <MacroPie label="Protein" v={totals.protein} t={nutritionTargets.protein} color="#7c5cff" />
          <MacroPie label="Carbs" v={totals.carbs} t={nutritionTargets.carbs} color="#39e6ff" />
          <MacroPie label="Fat" v={totals.fat} t={nutritionTargets.fat} color="#ff7a45" />
        </div>
      </motion.div>
    </Page>
  )
}

function MacroLine({ label, v, t, color, unit }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-semibold text-white/70">{label}</span>
        <span className="text-white/40">{Math.round(v)}/{t}{unit}</span>
      </div>
      <Bar value={v} max={t} color={color} height={7} />
    </div>
  )
}

function MacroPie({ label, v, t, color }) {
  return (
    <div className="flex flex-col items-center">
      <Ring value={v} max={t} size={74} stroke={8} color={color}>
        <span className="text-sm font-extrabold">{Math.round((v / t) * 100)}%</span>
      </Ring>
      <span className="mt-1 text-xs font-semibold text-white/60">{label}</span>
    </div>
  )
}

// Tiny inline sparkline
function MiniSpark({ data = [] }) {
  if (data.length < 2) return null
  const min = Math.min(...data), max = Math.max(...data)
  const range = max - min || 1
  const w = 120, h = 28
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - ((d - min) / range) * h
    return `${x},${y}`
  }).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-7 w-full" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke="#c6ff4a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
