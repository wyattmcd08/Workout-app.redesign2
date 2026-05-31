import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Plus, Syringe, Clock, Trash2, Beaker, Bell } from 'lucide-react'
import Page from '../components/layout/Page'
import Sheet from '../components/ui/Sheet'
import { useStore } from '../store/useStore'

// Units per ml on a U-100 insulin syringe: 100 units = 1 ml.
function reconstitution({ vialMg, bacWaterMl, doseMcg }) {
  const mg = Number(vialMg) || 0
  const ml = Number(bacWaterMl) || 0
  const dose = Number(doseMcg) || 0
  if (!mg || !ml) return { concMcgPerMl: 0, drawMl: 0, units: 0 }
  const concMcgPerMl = (mg * 1000) / ml
  const drawMl = dose / concMcgPerMl
  const units = drawMl * 100
  return { concMcgPerMl, drawMl, units }
}

export default function Peptides() {
  const nav = useNavigate()
  const { peptides, addPeptide, updatePeptide, removePeptide } = useStore()
  const [calc, setCalc] = useState(false)
  const [add, setAdd] = useState(false)

  return (
    <Page>
      <div className="flex items-center gap-3 pt-2 pb-4">
        <button onClick={() => nav(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/8 active:scale-90">
          <ArrowLeft size={20} />
        </button>
        <div>
          <p className="text-accent-cyan text-xs font-bold uppercase tracking-[0.18em]">Protocol</p>
          <h1 className="text-2xl font-extrabold tracking-tight">Peptides</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <button onClick={() => setCalc(true)} className="card-glow flex flex-col items-start gap-2 p-4 text-left active:scale-[0.98]">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-cyan/15 text-accent-cyan"><Beaker size={20} /></span>
          <p className="font-bold leading-tight">Reconstitution<br />Calculator</p>
        </button>
        <button onClick={() => setAdd(true)} className="card flex flex-col items-start gap-2 p-4 text-left active:scale-[0.98]">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-400"><Plus size={20} /></span>
          <p className="font-bold leading-tight">Add<br />Compound</p>
        </button>
      </div>

      <p className="section-title mb-3">Active Protocol</p>
      <div className="space-y-3">
        {peptides.map((p) => {
          const r = reconstitution(p)
          return (
            <motion.div key={p.id} layout className="card overflow-hidden p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-cyan/12 text-accent-cyan"><Syringe size={20} /></span>
                  <div>
                    <p className="font-bold">{p.compound}</p>
                    <p className="text-xs text-white/45">{p.doseMcg} mcg · {p.frequency}</p>
                  </div>
                </div>
                <button onClick={() => removePeptide(p.id)} className="text-white/30"><Trash2 size={16} /></button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <Mini label="Draw" value={`${r.units.toFixed(0)}u`} hint="on syringe" />
                <Mini label="Volume" value={`${r.drawMl.toFixed(3)}ml`} />
                <Mini label="Conc." value={`${(r.concMcgPerMl / 1000).toFixed(1)}mg/ml`} />
              </div>

              <div className="mt-3 flex items-center justify-between rounded-2xl bg-white/5 px-4 py-2.5">
                <div className="flex items-center gap-2 text-white/60">
                  <Clock size={15} /><span className="text-sm font-semibold">{p.timeOfDay}</span>
                </div>
                <button onClick={() => updatePeptide(p.id, { active: !p.active })}
                  className={'pill ' + (p.active ? 'bg-accent-lime/15 text-accent-lime' : 'bg-white/8 text-white/40')}>
                  <Bell size={12} /> {p.active ? 'Reminder on' : 'Off'}
                </button>
              </div>
              {p.notes && <p className="mt-2 text-xs text-white/40">{p.notes}</p>}
            </motion.div>
          )
        })}
      </div>

      <p className="mt-5 rounded-2xl bg-white/4 p-3 text-center text-[11px] leading-relaxed text-white/35">
        For tracking purposes only. Not medical advice — consult a licensed professional before use.
      </p>

      <ReconSheet open={calc} onClose={() => setCalc(false)} />
      <AddPeptideSheet open={add} onClose={() => setAdd(false)} onSave={(p) => { addPeptide(p); setAdd(false) }} />
    </Page>
  )
}

function ReconSheet({ open, onClose }) {
  const [f, setF] = useState({ vialMg: 5, bacWaterMl: 2, doseMcg: 250 })
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const r = reconstitution(f)
  return (
    <Sheet open={open} onClose={onClose} title="Reconstitution">
      <div className="space-y-3 pb-4">
        <Field l="Peptide in vial (mg)"><input inputMode="decimal" value={f.vialMg} onChange={(e) => set('vialMg', e.target.value)} className="input" /></Field>
        <Field l="BAC water added (ml)"><input inputMode="decimal" value={f.bacWaterMl} onChange={(e) => set('bacWaterMl', e.target.value)} className="input" /></Field>
        <Field l="Desired dose (mcg)"><input inputMode="decimal" value={f.doseMcg} onChange={(e) => set('doseMcg', e.target.value)} className="input" /></Field>

        <div className="card-glow p-5 text-center">
          <p className="section-title">Draw to</p>
          <p className="my-1 text-5xl font-extrabold text-accent-cyan">{r.units.toFixed(0)}<span className="text-xl text-white/40"> units</span></p>
          <p className="text-sm text-white/45">{r.drawMl.toFixed(3)} ml · on a U-100 insulin syringe</p>
          <div className="mt-3 h-2 rounded-full bg-white/10">
            <div className="h-full rounded-full bg-accent-cyan" style={{ width: `${Math.min(100, r.units)}%` }} />
          </div>
          <p className="mt-2 text-xs text-white/35">Concentration: {(r.concMcgPerMl / 1000).toFixed(2)} mg/ml</p>
        </div>
      </div>
    </Sheet>
  )
}

function AddPeptideSheet({ open, onClose, onSave }) {
  const [f, setF] = useState({ compound: '', vialMg: 5, bacWaterMl: 2, doseMcg: 250, frequency: 'Daily', timeOfDay: '08:00', notes: '' })
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
  return (
    <Sheet open={open} onClose={onClose} title="Add Compound">
      <div className="space-y-3 pb-4">
        <input value={f.compound} onChange={(e) => set('compound', e.target.value)} placeholder="Compound name" className="input" />
        <div className="grid grid-cols-3 gap-2">
          <Field l="Vial mg"><input inputMode="decimal" value={f.vialMg} onChange={(e) => set('vialMg', e.target.value)} className="input text-center px-1" /></Field>
          <Field l="BAC ml"><input inputMode="decimal" value={f.bacWaterMl} onChange={(e) => set('bacWaterMl', e.target.value)} className="input text-center px-1" /></Field>
          <Field l="Dose mcg"><input inputMode="decimal" value={f.doseMcg} onChange={(e) => set('doseMcg', e.target.value)} className="input text-center px-1" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field l="Frequency">
            <select value={f.frequency} onChange={(e) => set('frequency', e.target.value)} className="input">
              {['Daily', 'Twice daily', 'EOD', '5 on / 2 off', 'Weekly'].map((o) => <option key={o} className="bg-ink-800">{o}</option>)}
            </select>
          </Field>
          <Field l="Time"><input type="time" value={f.timeOfDay} onChange={(e) => set('timeOfDay', e.target.value)} className="input" /></Field>
        </div>
        <input value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Notes" className="input" />
        <button onClick={() => f.compound && onSave(f)} className="btn-primary w-full">Add to Protocol</button>
      </div>
    </Sheet>
  )
}

const Mini = ({ label, value, hint }) => (
  <div className="rounded-2xl bg-white/5 p-2.5 text-center">
    <p className="text-base font-extrabold">{value}</p>
    <p className="text-[10px] text-white/40">{label}{hint ? ` · ${hint}` : ''}</p>
  </div>
)
const Field = ({ l, children }) => (
  <div>
    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-white/40">{l}</p>
    {children}
  </div>
)
