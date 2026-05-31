import { useState } from 'react'
import { motion } from 'framer-motion'
import Sheet from '../ui/Sheet'
import { computeCalories, ACTIVITY_OPTIONS, lbToKg } from '../../lib/calories'

// Inline calorie calculator. Users enter stats -> maintenance / cut / bulk.
export default function CalorieCalculator({ open, onClose, onApply }) {
  const [f, setF] = useState({ heightFt: 5, heightIn: 11, weightLb: 190, age: 26, sex: 'male', activity: 'moderate' })
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))

  const heightCm = (Number(f.heightFt) * 12 + Number(f.heightIn)) * 2.54
  const res = computeCalories({
    heightCm,
    weightKg: lbToKg(Number(f.weightLb) || 0),
    age: f.age,
    sex: f.sex,
    activity: f.activity,
  })

  return (
    <Sheet open={open} onClose={onClose} title="Calorie Calculator">
      <div className="space-y-4 pb-4">
        {/* sex */}
        <div className="flex gap-2">
          {['male', 'female'].map((s) => (
            <button key={s} onClick={() => set('sex', s)}
              className={'flex-1 rounded-2xl py-3 text-sm font-bold capitalize transition ' + (f.sex === s ? 'bg-brand-500 text-white' : 'bg-white/6 text-white/55')}>
              {s}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Age">
            <input inputMode="numeric" value={f.age} onChange={(e) => set('age', e.target.value)} className="input text-center" />
          </Field>
          <Field label="Weight (lb)">
            <input inputMode="decimal" value={f.weightLb} onChange={(e) => set('weightLb', e.target.value)} className="input text-center" />
          </Field>
          <Field label="Height (ft)">
            <input inputMode="numeric" value={f.heightFt} onChange={(e) => set('heightFt', e.target.value)} className="input text-center" />
          </Field>
          <Field label="Height (in)">
            <input inputMode="numeric" value={f.heightIn} onChange={(e) => set('heightIn', e.target.value)} className="input text-center" />
          </Field>
        </div>

        <Field label="Activity level">
          <div className="grid grid-cols-1 gap-2">
            {ACTIVITY_OPTIONS.map((a) => (
              <button key={a.id} onClick={() => set('activity', a.id)}
                className={'flex items-center justify-between rounded-2xl px-4 py-2.5 text-left transition ' + (f.activity === a.id ? 'bg-brand-500/20 border border-brand-500/50' : 'bg-white/5 border border-transparent')}>
                <span className="text-sm font-semibold">{a.label}</span>
                <span className="text-xs text-white/40">{a.hint}</span>
              </button>
            ))}
          </div>
        </Field>

        {/* results */}
        <div className="grid grid-cols-3 gap-2">
          <ResultCard label="Cut" value={res.cut} sub={`-${res.cutRate} lb/wk`} color="#39e6ff" onClick={() => onApply?.(res.cut)} />
          <ResultCard label="Maintain" value={res.maintenance} sub="hold weight" color="#c6ff4a" onClick={() => onApply?.(res.maintenance)} highlight />
          <ResultCard label="Bulk" value={res.bulk} sub={`+${res.bulkRate} lb/wk`} color="#ff7a45" onClick={() => onApply?.(res.bulk)} />
        </div>
        <p className="text-center text-xs text-white/35">Tap a target to apply it to your tracker.</p>
      </div>
    </Sheet>
  )
}

const Field = ({ label, children }) => (
  <div>
    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-white/40">{label}</p>
    {children}
  </div>
)

function ResultCard({ label, value, sub, color, onClick, highlight }) {
  return (
    <motion.button whileTap={{ scale: 0.96 }} onClick={onClick}
      className={'rounded-2xl p-3 text-center ' + (highlight ? 'bg-white/8' : 'bg-white/5')}>
      <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">{label}</p>
      <p className="text-xl font-extrabold" style={{ color }}>{value}</p>
      <p className="text-[10px] text-white/40">{sub}</p>
    </motion.button>
  )
}
