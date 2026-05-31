import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Plus, Camera, Trash2, Target, Ruler } from 'lucide-react'
import Page from '../components/layout/Page'
import Header from '../components/ui/Header'
import Chart from '../components/ui/Chart'
import Bar from '../components/ui/Bar'
import Sheet from '../components/ui/Sheet'
import Heatmap from '../components/progress/Heatmap'
import { useStore } from '../store/useStore'
import { fmtDate, fmtTime, clamp } from '../lib/utils'

const TABS = ['Stats', 'Photos', 'Consistency']

export default function Progress() {
  const [tab, setTab] = useState('Stats')
  return (
    <Page>
      <Header eyebrow="Physique" title="Progress" />
      <div className="mb-4 flex rounded-2xl bg-white/6 p-1">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={'flex-1 rounded-xl py-2 text-sm font-bold transition ' + (tab === t ? 'bg-brand-500 text-white' : 'text-white/50')}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Stats' && <StatsTab />}
      {tab === 'Photos' && <PhotosTab />}
      {tab === 'Consistency' && <ConsistencyTab />}
    </Page>
  )
}

/* ---------------- Stats ---------------- */
function StatsTab() {
  const { bodyLog, measurements, goals, addBodyEntry, setMeasurements, addGoal, removeGoal } = useStore()
  const [logOpen, setLogOpen] = useState(false)
  const [measOpen, setMeasOpen] = useState(false)
  const [goalOpen, setGoalOpen] = useState(false)

  const sorted = [...bodyLog].sort((a, b) => a.date - b.date)
  const weightData = sorted.map((d) => ({ date: d.date, value: Math.round(d.weightLb * 10) / 10 }))
  const bfData = sorted.filter((d) => d.bodyFat).map((d) => ({ date: d.date, value: Math.round(d.bodyFat * 10) / 10 }))
  const latest = sorted[sorted.length - 1]

  return (
    <>
      <div className="card p-5 mb-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="section-title">Body Weight</p>
            <p className="text-3xl font-extrabold">{latest ? latest.weightLb.toFixed(1) : '—'}<span className="text-base text-white/40"> lb</span></p>
          </div>
          <button onClick={() => setLogOpen(true)} className="btn-ghost"><Plus size={16} /> Log</button>
        </div>
        <Chart data={weightData} color="#c6ff4a" height={150} />
      </div>

      <div className="card p-5 mb-4">
        <p className="section-title mb-1">Body Fat %</p>
        <p className="mb-2 text-3xl font-extrabold">{latest?.bodyFat ? latest.bodyFat.toFixed(1) : '—'}<span className="text-base text-white/40"> %</span></p>
        <Chart data={bfData} color="#ff7a45" height={130} />
      </div>

      {/* measurements */}
      <div className="card p-5 mb-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="section-title flex items-center gap-1.5"><Ruler size={14} /> Measurements</p>
          <button onClick={() => setMeasOpen(true)} className="text-sm font-semibold text-brand-400">Edit</button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {Object.entries(measurements).map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-white/5 p-3 text-center">
              <p className="text-xl font-extrabold">{v}"</p>
              <p className="text-[11px] capitalize text-white/40">{k}</p>
            </div>
          ))}
        </div>
      </div>

      {/* goals */}
      <div className="mb-2 flex items-center justify-between">
        <p className="section-title flex items-center gap-1.5"><Target size={14} /> Goals</p>
        <button onClick={() => setGoalOpen(true)} className="text-sm font-semibold text-brand-400">+ Add</button>
      </div>
      <div className="space-y-3">
        {goals.map((g) => {
          const pct = clamp((g.current / g.target) * 100, 0, 100)
          return (
            <div key={g.id} className="card p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="font-semibold">{g.label}</p>
                <button onClick={() => removeGoal(g.id)} className="text-white/30"><Trash2 size={15} /></button>
              </div>
              <Bar value={g.current} max={g.target} color="#7c5cff" />
              <p className="mt-1.5 text-xs text-white/40">{g.current}{g.unit} of {g.target}{g.unit} · {Math.round(pct)}%</p>
            </div>
          )
        })}
      </div>

      <LogWeightSheet open={logOpen} onClose={() => setLogOpen(false)} onSave={(e) => { addBodyEntry(e); setLogOpen(false) }} />
      <MeasurementsSheet open={measOpen} onClose={() => setMeasOpen(false)} values={measurements} onSave={(m) => { setMeasurements(m); setMeasOpen(false) }} />
      <GoalSheet open={goalOpen} onClose={() => setGoalOpen(false)} onSave={(g) => { addGoal(g); setGoalOpen(false) }} />
    </>
  )
}

function LogWeightSheet({ open, onClose, onSave }) {
  const [w, setW] = useState(''); const [bf, setBf] = useState('')
  return (
    <Sheet open={open} onClose={onClose} title="Log Body Stats">
      <div className="space-y-3 pb-4">
        <Field l="Weight (lb)"><input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} className="input" placeholder="190.0" /></Field>
        <Field l="Body fat % (optional)"><input inputMode="decimal" value={bf} onChange={(e) => setBf(e.target.value)} className="input" placeholder="15.0" /></Field>
        <button onClick={() => w && onSave({ weightLb: Number(w), bodyFat: bf ? Number(bf) : undefined })} className="btn-primary w-full">Save Entry</button>
      </div>
    </Sheet>
  )
}
function MeasurementsSheet({ open, onClose, values, onSave }) {
  const [m, setM] = useState(values)
  return (
    <Sheet open={open} onClose={onClose} title="Measurements (inches)">
      <div className="grid grid-cols-2 gap-3 pb-4">
        {Object.keys(values).map((k) => (
          <Field key={k} l={k}><input inputMode="decimal" value={m[k]} onChange={(e) => setM((s) => ({ ...s, [k]: Number(e.target.value) || 0 }))} className="input text-center" /></Field>
        ))}
        <button onClick={() => onSave(m)} className="btn-primary col-span-2 w-full">Save</button>
      </div>
    </Sheet>
  )
}
function GoalSheet({ open, onClose, onSave }) {
  const [g, setG] = useState({ label: '', current: '', target: '', unit: 'lb' })
  return (
    <Sheet open={open} onClose={onClose} title="New Goal">
      <div className="space-y-3 pb-4">
        <input value={g.label} onChange={(e) => setG((s) => ({ ...s, label: e.target.value }))} placeholder="Goal name" className="input" />
        <div className="grid grid-cols-3 gap-2">
          <Field l="Current"><input inputMode="decimal" value={g.current} onChange={(e) => setG((s) => ({ ...s, current: e.target.value }))} className="input text-center px-1" /></Field>
          <Field l="Target"><input inputMode="decimal" value={g.target} onChange={(e) => setG((s) => ({ ...s, target: e.target.value }))} className="input text-center px-1" /></Field>
          <Field l="Unit"><input value={g.unit} onChange={(e) => setG((s) => ({ ...s, unit: e.target.value }))} className="input text-center px-1" /></Field>
        </div>
        <button onClick={() => g.label && onSave({ label: g.label, current: Number(g.current) || 0, target: Number(g.target) || 1, unit: g.unit })} className="btn-primary w-full">Add Goal</button>
      </div>
    </Sheet>
  )
}

/* ---------------- Photos ---------------- */
function PhotosTab() {
  const { photos, addPhoto, removePhoto } = useStore()
  const fileRef = useRef(null)
  const [pending, setPending] = useState(null)
  const [meta, setMeta] = useState({ pose: 'Front', pump: false, notes: '' })

  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { setPending(reader.result); setMeta({ pose: 'Front', pump: false, notes: '' }) }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <>
      <button onClick={() => fileRef.current?.click()} className="btn-primary mb-4 w-full">
        <Camera size={18} /> Add Progress Photo
      </button>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />

      {photos.length === 0 && (
        <div className="card p-10 text-center">
          <Camera size={28} className="mx-auto mb-2 text-white/30" />
          <p className="text-white/40">No photos yet.</p>
          <p className="text-sm text-white/30">Track your physique over time.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {photos.map((p) => (
          <motion.div key={p.id} layout className="card relative overflow-hidden">
            <img src={p.src} alt={p.pose} className="aspect-[3/4] w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2.5">
              <div className="flex items-center gap-1.5">
                <span className="pill bg-brand-500/80 text-white">{p.pose}</span>
                {p.pump && <span className="pill bg-accent-orange/80 text-white">Pump</span>}
              </div>
              <p className="mt-1 text-[11px] text-white/70">{fmtDate(p.date)} · {fmtTime(p.date)}</p>
            </div>
            <button onClick={() => removePhoto(p.id)} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white/80">
              <Trash2 size={13} />
            </button>
          </motion.div>
        ))}
      </div>

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Tag Photo">
        {pending && (
          <div className="space-y-3 pb-4">
            <img src={pending} alt="preview" className="mx-auto max-h-52 rounded-2xl object-cover" />
            <div className="flex gap-2">
              {['Front', 'Back', 'Side'].map((pose) => (
                <button key={pose} onClick={() => setMeta((m) => ({ ...m, pose }))}
                  className={'flex-1 rounded-2xl py-2.5 text-sm font-bold transition ' + (meta.pose === pose ? 'bg-brand-500 text-white' : 'bg-white/6 text-white/55')}>
                  {pose}
                </button>
              ))}
            </div>
            <button onClick={() => setMeta((m) => ({ ...m, pump: !m.pump }))}
              className={'w-full rounded-2xl py-2.5 text-sm font-bold transition ' + (meta.pump ? 'bg-accent-orange text-ink-950' : 'bg-white/6 text-white/55')}>
              {meta.pump ? '💪 Pump' : 'No Pump'}
            </button>
            <input value={meta.notes} onChange={(e) => setMeta((m) => ({ ...m, notes: e.target.value }))} placeholder="Notes" className="input" />
            <button onClick={() => { addPhoto({ src: pending, ...meta }); setPending(null) }} className="btn-primary w-full">Save Photo</button>
          </div>
        )}
      </Sheet>
    </>
  )
}

/* ---------------- Consistency ---------------- */
function ConsistencyTab() {
  const { consistency } = useStore()
  const workoutDays = Object.values(consistency).filter((c) => c.workedOut).length
  const nutritionDays = Object.values(consistency).filter((c) => c.hitNutrition).length
  return (
    <>
      <div className="card p-5 mb-4">
        <p className="section-title mb-3">Workout Consistency</p>
        <Heatmap consistency={consistency} field="workedOut" color="#7c5cff" />
        <p className="mt-3 text-sm text-white/45">{workoutDays} training days logged</p>
      </div>
      <div className="card p-5 mb-4">
        <p className="section-title mb-3">Nutrition Consistency</p>
        <Heatmap consistency={consistency} field="hitNutrition" color="#c6ff4a" />
        <p className="mt-3 text-sm text-white/45">{nutritionDays} days on target</p>
      </div>
      <div className="card p-5">
        <p className="section-title mb-2">Calendar</p>
        <CalendarGrid consistency={consistency} />
      </div>
    </>
  )
}

function CalendarGrid({ consistency }) {
  const now = new Date()
  const year = now.getFullYear(), month = now.getMonth()
  const first = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  return (
    <>
      <p className="mb-2 text-sm font-bold">{now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
      <div className="grid grid-cols-7 gap-1.5">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="text-center text-[10px] text-white/30">{d}</span>)}
        {cells.map((day, i) => {
          if (!day) return <span key={i} />
          const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const c = consistency[key]
          return (
            <div key={i} className={'flex aspect-square items-center justify-center rounded-lg text-xs font-semibold ' +
              (c?.workedOut ? 'bg-brand-500 text-white' : c?.hitNutrition ? 'bg-accent-lime/30 text-white' : 'bg-white/5 text-white/40')}>
              {day}
            </div>
          )
        })}
      </div>
    </>
  )
}

const Field = ({ l, children }) => (
  <div>
    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-white/40">{l}</p>
    {children}
  </div>
)
