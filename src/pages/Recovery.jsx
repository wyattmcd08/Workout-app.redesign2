import { useState } from 'react'
import { motion } from 'framer-motion'
import Page from '../components/layout/Page'
import Header from '../components/ui/Header'
import Ring from '../components/ui/Ring'
import { BodyFront, BodyBack } from '../components/recovery/BodyDiagram'
import { useStore } from '../store/useStore'
import { computeFatigue, bodyReadiness, recoveryHours, fatigueColor, fatigueLabel } from '../lib/fatigue'
import { MUSCLES } from '../data/exercises'
import { hoursToText } from '../lib/utils'

export default function Recovery() {
  const { history } = useStore()
  const [side, setSide] = useState('front')
  const [selected, setSelected] = useState(null)

  const fatigue = computeFatigue(history)
  const readiness = bodyReadiness(fatigue)

  const ranked = [...MUSCLES]
    .map((m) => ({ ...m, f: fatigue[m.id], rec: recoveryHours(fatigue, m.id) }))
    .sort((a, b) => b.f - a.f)

  const sel = selected ? ranked.find((m) => m.id === selected) : null

  return (
    <Page>
      <Header eyebrow="Readiness" title="Recovery" />

      {/* Readiness hero */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card-glow flex items-center gap-5 p-5 mb-4">
        <Ring value={readiness} max={100} size={104} stroke={11} color={fatigueColor(100 - readiness)}>
          <span className="text-3xl font-extrabold">{readiness}</span>
          <span className="text-[10px] font-semibold text-white/45">READY</span>
        </Ring>
        <div className="flex-1">
          <p className="text-lg font-bold">
            {readiness > 75 ? 'Primed to train' : readiness > 50 ? 'Train with focus' : 'Prioritize recovery'}
          </p>
          <p className="text-sm text-white/45 mt-1">
            {ranked[0].f > 30
              ? `${ranked[0].label} is your most fatigued group.`
              : 'Most muscle groups are fresh.'}
          </p>
        </div>
      </motion.div>

      {/* Body map */}
      <div className="card p-4 mb-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="section-title">Muscle Map</p>
          <div className="flex rounded-full bg-white/6 p-0.5">
            {['front', 'back'].map((s) => (
              <button key={s} onClick={() => setSide(s)}
                className={'rounded-full px-4 py-1 text-xs font-bold capitalize transition ' + (side === s ? 'bg-brand-500 text-white' : 'text-white/50')}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto h-[380px] w-full max-w-[260px]">
          {side === 'front'
            ? <BodyFront fatigue={fatigue} onSelect={setSelected} selected={selected} />
            : <BodyBack fatigue={fatigue} onSelect={setSelected} selected={selected} />}
        </div>

        {/* legend */}
        <div className="mt-2 flex items-center justify-center gap-1">
          <span className="text-[10px] text-white/40">Fresh</span>
          <div className="h-1.5 w-32 rounded-full" style={{ background: 'linear-gradient(90deg,#39e6ff,#c6ff4a,#ff7a45,#ff4d6d)' }} />
          <span className="text-[10px] text-white/40">Cooked</span>
        </div>

        {sel && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-2xl bg-white/5 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">{sel.label}</p>
                <p className="text-xs" style={{ color: fatigueColor(sel.f) }}>{fatigueLabel(sel.f)}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold" style={{ color: fatigueColor(sel.f) }}>{sel.f}%</p>
                <p className="text-xs text-white/40">recovers {hoursToText(sel.rec)}</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Muscle list */}
      <p className="section-title mb-3">All Muscle Groups</p>
      <div className="card divide-y divide-white/5 overflow-hidden">
        {ranked.map((m) => (
          <button key={m.id} onClick={() => setSelected(m.id)} className="flex w-full items-center gap-3 px-4 py-3 active:bg-white/5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: fatigueColor(m.f) }} />
            <span className="flex-1 text-left text-sm font-semibold">{m.label}</span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/8">
              <div className="h-full rounded-full" style={{ width: `${m.f}%`, background: fatigueColor(m.f) }} />
            </div>
            <span className="w-9 text-right text-xs font-bold text-white/60">{m.f}%</span>
          </button>
        ))}
      </div>
    </Page>
  )
}
