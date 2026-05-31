import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, User, Target, Apple, RotateCcw } from 'lucide-react'
import Page from '../components/layout/Page'
import { useStore } from '../store/useStore'
import { computeCalories, suggestMacros, lbToKg, kgToLb } from '../lib/calories'

const GOALS = [
  { id: 'cut', label: 'Cut' },
  { id: 'maintain', label: 'Maintain' },
  { id: 'gain', label: 'Bulk' },
]

export default function Settings() {
  const nav = useNavigate()
  const { profile, nutritionTargets, updateProfile, setNutritionTargets, resetAll } = useStore()
  const [p, setP] = useState({ ...profile, weightLb: kgToLb(profile.weightKg) })
  const [t, setT] = useState(nutritionTargets)

  const saveProfile = () => updateProfile({
    name: p.name, sex: p.sex, age: Number(p.age), activity: p.activity, goal: p.goal,
    weightKg: lbToKg(Number(p.weightLb)), heightCm: Number(p.heightCm),
  })

  const autoCalc = () => {
    const r = computeCalories({ heightCm: p.heightCm, weightKg: lbToKg(Number(p.weightLb)), age: p.age, sex: p.sex, activity: p.activity })
    const cals = p.goal === 'cut' ? r.cut : p.goal === 'gain' ? r.bulk : r.maintenance
    const m = suggestMacros(cals, Number(p.weightLb), p.goal)
    const next = { calories: cals, ...m }
    setT(next); setNutritionTargets(next); saveProfile()
  }

  return (
    <Page>
      <div className="flex items-center gap-3 pt-2 pb-4">
        <button onClick={() => nav(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/8 active:scale-90">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>
      </div>

      {/* Profile */}
      <Section icon={User} title="Profile">
        <input value={p.name} onChange={(e) => setP((s) => ({ ...s, name: e.target.value }))} onBlur={saveProfile} placeholder="Name" className="input" />
        <div className="grid grid-cols-2 gap-2">
          <Field l="Age"><input inputMode="numeric" value={p.age} onChange={(e) => setP((s) => ({ ...s, age: e.target.value }))} onBlur={saveProfile} className="input text-center" /></Field>
          <Field l="Weight (lb)"><input inputMode="decimal" value={p.weightLb} onChange={(e) => setP((s) => ({ ...s, weightLb: e.target.value }))} onBlur={saveProfile} className="input text-center" /></Field>
          <Field l="Height (cm)"><input inputMode="numeric" value={p.heightCm} onChange={(e) => setP((s) => ({ ...s, heightCm: e.target.value }))} onBlur={saveProfile} className="input text-center" /></Field>
          <Field l="Sex">
            <select value={p.sex} onChange={(e) => { setP((s) => ({ ...s, sex: e.target.value })); }} onBlur={saveProfile} className="input">
              <option value="male" className="bg-ink-800">Male</option>
              <option value="female" className="bg-ink-800">Female</option>
            </select>
          </Field>
        </div>
        <Field l="Goal">
          <div className="flex gap-2">
            {GOALS.map((g) => (
              <button key={g.id} onClick={() => { setP((s) => ({ ...s, goal: g.id })); updateProfile({ goal: g.id }) }}
                className={'flex-1 rounded-2xl py-2.5 text-sm font-bold transition ' + (p.goal === g.id ? 'bg-brand-500 text-white' : 'bg-white/6 text-white/55')}>
                {g.label}
              </button>
            ))}
          </div>
        </Field>
      </Section>

      {/* Nutrition targets */}
      <Section icon={Apple} title="Nutrition Targets">
        <button onClick={autoCalc} className="btn-primary mb-1 w-full">
          <Target size={16} /> Auto-calculate from profile
        </button>
        <div className="grid grid-cols-2 gap-2">
          <Field l="Calories"><input inputMode="numeric" value={t.calories} onChange={(e) => setT((s) => ({ ...s, calories: Number(e.target.value) || 0 }))} onBlur={() => setNutritionTargets(t)} className="input text-center" /></Field>
          <Field l="Protein (g)"><input inputMode="numeric" value={t.protein} onChange={(e) => setT((s) => ({ ...s, protein: Number(e.target.value) || 0 }))} onBlur={() => setNutritionTargets(t)} className="input text-center" /></Field>
          <Field l="Carbs (g)"><input inputMode="numeric" value={t.carbs} onChange={(e) => setT((s) => ({ ...s, carbs: Number(e.target.value) || 0 }))} onBlur={() => setNutritionTargets(t)} className="input text-center" /></Field>
          <Field l="Fat (g)"><input inputMode="numeric" value={t.fat} onChange={(e) => setT((s) => ({ ...s, fat: Number(e.target.value) || 0 }))} onBlur={() => setNutritionTargets(t)} className="input text-center" /></Field>
        </div>
      </Section>

      <button onClick={() => { if (confirm('Reset all data to demo defaults?')) resetAll() }}
        className="btn-ghost w-full text-accent-red">
        <RotateCcw size={16} /> Reset all data
      </button>
    </Page>
  )
}

const Section = ({ icon: Icon, title, children }) => (
  <div className="card mb-4 space-y-3 p-5">
    <p className="section-title flex items-center gap-1.5"><Icon size={14} /> {title}</p>
    {children}
  </div>
)
const Field = ({ l, children }) => (
  <div>
    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-white/40">{l}</p>
    {children}
  </div>
)
