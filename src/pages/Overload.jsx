import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Trophy, TrendingUp, ChevronRight } from 'lucide-react'
import Page from '../components/layout/Page'
import Chart from '../components/ui/Chart'
import Sheet from '../components/ui/Sheet'
import { useStore } from '../store/useStore'
import { e1rmSeries, volumeSeries, bestE1rm } from '../store/selectors'
import { MUSCLE_GROUPS } from '../data/exercises'
import { EXERCISE_LIBRARY, exerciseById } from '../data/exercises'
import { fmtDate } from '../lib/utils'

export default function Overload() {
  const nav = useNavigate()
  const { history, featuredPRs, prs } = useStore()
  const [detail, setDetail] = useState(null)

  // Group exercises that actually have history
  const trained = EXERCISE_LIBRARY.filter((e) =>
    history.some((s) => s.exercises?.some((x) => x.exerciseId === e.id))
  )

  return (
    <Page>
      <div className="flex items-center gap-3 pt-2 pb-4">
        <button onClick={() => nav(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/8 active:scale-90">
          <ArrowLeft size={20} />
        </button>
        <div>
          <p className="text-brand-400 text-xs font-bold uppercase tracking-[0.18em]">Strength</p>
          <h1 className="text-2xl font-extrabold tracking-tight">Progressive Overload</h1>
        </div>
      </div>

      {/* Featured PRs */}
      <p className="section-title mb-3">Featured PRs</p>
      <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1 mb-5">
        {featuredPRs.map((id, i) => {
          const def = exerciseById(id)
          const pr = prs[id]
          return (
            <motion.button key={id} onClick={() => setDetail(id)}
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
              className="card-glow relative min-w-[160px] flex-1 overflow-hidden p-4 text-left active:scale-[0.98]">
              <Trophy size={18} className="mb-6 text-accent-lime" />
              <p className="text-3xl font-extrabold">{pr?.weight || bestE1rm(history, id)}<span className="text-sm text-white/40"> lb</span></p>
              <p className="text-sm font-semibold text-white/70">{def?.name}</p>
              <p className="text-[11px] text-white/35">{pr ? fmtDate(pr.date) : 'best e1RM'}</p>
            </motion.button>
          )
        })}
      </div>

      {/* Grouped exercises */}
      {Object.entries(MUSCLE_GROUPS).map(([group]) => {
        const exs = trained.filter((e) => e.group === group)
        if (!exs.length) return null
        return (
          <div key={group} className="mb-5">
            <p className="section-title mb-3">{group}</p>
            <div className="card divide-y divide-white/5 overflow-hidden">
              {exs.map((e) => {
                const series = e1rmSeries(history, e.id)
                const first = series[0]?.value || 0
                const last = series[series.length - 1]?.value || 0
                const delta = last - first
                return (
                  <button key={e.id} onClick={() => setDetail(e.id)} className="flex w-full items-center gap-3 px-4 py-3 active:bg-white/5">
                    <div className="flex-1 text-left">
                      <p className="font-semibold">{e.name}</p>
                      <p className="text-xs text-white/40">est. 1RM {last} lb</p>
                    </div>
                    <span className={'pill ' + (delta >= 0 ? 'bg-accent-lime/15 text-accent-lime' : 'bg-accent-orange/15 text-accent-orange')}>
                      <TrendingUp size={12} />{delta >= 0 ? '+' : ''}{delta}
                    </span>
                    <ChevronRight size={16} className="text-white/30" />
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}

      <ExerciseDetail id={detail} onClose={() => setDetail(null)} history={history} prs={prs} />
    </Page>
  )
}

function ExerciseDetail({ id, onClose, history, prs }) {
  const [metric, setMetric] = useState('e1rm')
  if (!id) return null
  const def = exerciseById(id)
  const series = metric === 'e1rm' ? e1rmSeries(history, id) : volumeSeries(history, id)
  const last = series[series.length - 1]?.value || 0
  const first = series[0]?.value || 0
  const pr = prs[id]

  return (
    <Sheet open={!!id} onClose={onClose} title={def?.name || 'Exercise'}>
      <div className="pb-4">
        <div className="mb-3 flex rounded-full bg-white/6 p-0.5">
          {[['e1rm', 'Est. 1RM'], ['vol', 'Volume']].map(([m, l]) => (
            <button key={m} onClick={() => setMetric(m)}
              className={'flex-1 rounded-full py-1.5 text-sm font-bold transition ' + (metric === m ? 'bg-brand-500 text-white' : 'text-white/50')}>
              {l}
            </button>
          ))}
        </div>

        <div className="card p-4 mb-3">
          <div className="mb-2 flex items-end justify-between">
            <div>
              <p className="text-3xl font-extrabold">{last}<span className="text-sm text-white/40"> {metric === 'e1rm' ? 'lb' : 'vol'}</span></p>
              <p className={'text-xs font-semibold ' + (last - first >= 0 ? 'text-accent-lime' : 'text-accent-orange')}>
                {last - first >= 0 ? '+' : ''}{last - first} since start
              </p>
            </div>
            {pr && (
              <div className="text-right">
                <p className="text-xs text-white/40">PR</p>
                <p className="font-bold text-accent-lime">{pr.weight} × {pr.reps}</p>
              </div>
            )}
          </div>
          <Chart data={series} color={metric === 'e1rm' ? '#7c5cff' : '#39e6ff'} height={180} />
        </div>

        <p className="section-title mb-2">Session History</p>
        <div className="space-y-2">
          {[...history].filter((s) => s.exercises?.some((x) => x.exerciseId === id)).map((s) => {
            const ex = s.exercises.find((x) => x.exerciseId === id)
            return (
              <div key={s.id} className="rounded-2xl bg-white/5 p-3">
                <div className="mb-1 flex justify-between text-xs text-white/40">
                  <span>{fmtDate(s.completedAt)}</span><span>{ex.sets.length} sets</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ex.sets.map((st, i) => (
                    <span key={i} className="rounded-lg bg-white/8 px-2 py-1 text-xs font-semibold">{st.weight}×{st.reps}</span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Sheet>
  )
}
