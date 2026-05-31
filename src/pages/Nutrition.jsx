import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calculator, Plus, Trash2, Coffee, Sun, Moon, Cookie, Flame } from 'lucide-react'
import Page from '../components/layout/Page'
import Header from '../components/ui/Header'
import Ring from '../components/ui/Ring'
import Bar from '../components/ui/Bar'
import Sheet from '../components/ui/Sheet'
import CalorieCalculator from '../components/nutrition/CalorieCalculator'
import { useStore } from '../store/useStore'
import { dayTotals } from '../store/selectors'
import { todayKey } from '../lib/utils'

const MEALS = [
  { id: 'breakfast', label: 'Breakfast', icon: Coffee },
  { id: 'lunch', label: 'Lunch', icon: Sun },
  { id: 'dinner', label: 'Dinner', icon: Moon },
  { id: 'snacks', label: 'Snacks', icon: Cookie },
]

export default function Nutrition() {
  const { nutritionTargets, foodLog, addFood, removeFood, setNutritionTargets, consistency } = useStore()
  const [calc, setCalc] = useState(false)
  const [addTo, setAddTo] = useState(null) // meal id

  const t = dayTotals(foodLog)
  const remaining = nutritionTargets.calories - t.cal

  // weekly average + streak/consistency
  const last7 = lastNDays(7)
  const weekAvg = Math.round(last7.reduce((a, k) => a + dayTotals(foodLog, k).cal, 0) / 7)
  const nutritionStreak = consistencyStreak(consistency)
  const consistencyScore = Math.round((last7.filter((k) => consistency[k]?.hitNutrition).length / 7) * 100)

  return (
    <Page>
      <Header
        eyebrow="Fuel"
        title="Nutrition"
        action={
          <button onClick={() => setCalc(true)} className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/8 text-brand-400 active:scale-90">
            <Calculator size={20} />
          </button>
        }
      />

      {/* Calorie hero */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card-glow p-5 mb-4">
        <div className="flex items-center justify-center">
          <Ring value={t.cal} max={nutritionTargets.calories} size={168} stroke={15} gradientId="nutri-ring">
            <span className="text-4xl font-extrabold leading-none">{Math.abs(remaining)}</span>
            <span className="text-[11px] font-semibold text-white/45 mt-1">
              {remaining >= 0 ? 'KCAL LEFT' : 'KCAL OVER'}
            </span>
          </Ring>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <Stat label="Eaten" value={t.cal} />
          <Stat label="Target" value={nutritionTargets.calories} />
          <Stat label="Burned" value="—" />
        </div>
      </motion.div>

      {/* Macros */}
      <div className="card p-5 mb-4">
        <p className="section-title mb-3">Macros</p>
        <div className="space-y-3">
          <MacroRow label="Protein" v={t.protein} t={nutritionTargets.protein} color="#7c5cff" />
          <MacroRow label="Carbs" v={t.carbs} t={nutritionTargets.carbs} color="#39e6ff" />
          <MacroRow label="Fat" v={t.fat} t={nutritionTargets.fat} color="#ff7a45" />
        </div>
      </div>

      {/* weekly stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <MiniStat icon={Flame} label="Streak" value={`${nutritionStreak}d`} color="text-accent-orange" />
        <MiniStat label="Weekly avg" value={weekAvg} sub="kcal" color="text-accent-cyan" />
        <MiniStat label="Consistency" value={`${consistencyScore}%`} color="text-accent-lime" />
      </div>

      {/* Meals */}
      <p className="section-title mb-3">Today's Meals</p>
      <div className="space-y-3">
        {MEALS.map(({ id, label, icon: Icon }) => {
          const items = foodLog[todayKey()]?.[id] || []
          const cals = items.reduce((a, f) => a + f.cal, 0)
          return (
            <div key={id} className="card overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/6 text-brand-400">
                  <Icon size={18} />
                </span>
                <div className="flex-1">
                  <p className="font-bold">{label}</p>
                  <p className="text-xs text-white/40">{cals} kcal · {items.length} items</p>
                </div>
                <button onClick={() => setAddTo(id)} className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 active:scale-90">
                  <Plus size={18} />
                </button>
              </div>
              {items.length > 0 && (
                <div className="divide-y divide-white/5 border-t border-white/5">
                  {items.map((f) => (
                    <div key={f.id} className="flex items-center gap-3 px-4 py-2.5">
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{f.name}</p>
                        <p className="text-[11px] text-white/40">{f.protein}p · {f.carbs}c · {f.fat}f</p>
                      </div>
                      <span className="text-sm font-bold text-white/70">{f.cal}</span>
                      <button onClick={() => removeFood(id, f.id)} className="text-white/30 active:scale-90">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <CalorieCalculator open={calc} onClose={() => setCalc(false)} onApply={(c) => { setNutritionTargets({ calories: c }); setCalc(false) }} />
      <AddFoodSheet meal={addTo} onClose={() => setAddTo(null)} onAdd={(food) => { addFood(addTo, food); setAddTo(null) }} />
    </Page>
  )
}

function AddFoodSheet({ meal, onClose, onAdd }) {
  const [f, setF] = useState({ name: '', cal: '', protein: '', carbs: '', fat: '' })
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const submit = () => {
    if (!f.name || !f.cal) return
    onAdd({ name: f.name, cal: Number(f.cal) || 0, protein: Number(f.protein) || 0, carbs: Number(f.carbs) || 0, fat: Number(f.fat) || 0 })
    setF({ name: '', cal: '', protein: '', carbs: '', fat: '' })
  }
  const QUICK = [
    { name: 'Chicken breast (6oz)', cal: 280, protein: 52, carbs: 0, fat: 6 },
    { name: 'White rice (1 cup)', cal: 205, protein: 4, carbs: 45, fat: 0 },
    { name: 'Whey shake', cal: 150, protein: 30, carbs: 4, fat: 2 },
    { name: 'Avocado', cal: 240, protein: 3, carbs: 12, fat: 22 },
  ]
  return (
    <Sheet open={!!meal} onClose={onClose} title={`Add to ${meal || ''}`}>
      <div className="space-y-3 pb-4">
        <input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Food name" className="input" />
        <div className="grid grid-cols-4 gap-2">
          <Labeled l="Cal"><input inputMode="numeric" value={f.cal} onChange={(e) => set('cal', e.target.value)} className="input text-center px-1" /></Labeled>
          <Labeled l="P"><input inputMode="numeric" value={f.protein} onChange={(e) => set('protein', e.target.value)} className="input text-center px-1" /></Labeled>
          <Labeled l="C"><input inputMode="numeric" value={f.carbs} onChange={(e) => set('carbs', e.target.value)} className="input text-center px-1" /></Labeled>
          <Labeled l="F"><input inputMode="numeric" value={f.fat} onChange={(e) => set('fat', e.target.value)} className="input text-center px-1" /></Labeled>
        </div>
        <button onClick={submit} className="btn-primary w-full">Add Food</button>

        <p className="section-title pt-2">Quick add</p>
        <div className="space-y-2">
          {QUICK.map((q) => (
            <button key={q.name} onClick={() => onAdd(q)} className="flex w-full items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-left active:scale-[0.98]">
              <span className="text-sm font-semibold">{q.name}</span>
              <span className="text-sm font-bold text-white/60">{q.cal}</span>
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  )
}

const Labeled = ({ l, children }) => (
  <div>
    <p className="mb-1 text-center text-[10px] font-bold uppercase text-white/40">{l}</p>
    {children}
  </div>
)
const Stat = ({ label, value }) => (
  <div>
    <p className="text-xl font-extrabold">{value}</p>
    <p className="text-[11px] text-white/40">{label}</p>
  </div>
)
const MiniStat = ({ icon: Icon, label, value, sub, color }) => (
  <div className="card p-3 text-center">
    {Icon && <Icon size={16} className={'mx-auto mb-1 ' + color} />}
    <p className={'text-lg font-extrabold ' + color}>{value}</p>
    <p className="text-[10px] text-white/40">{label}{sub ? ` ${sub}` : ''}</p>
  </div>
)
function MacroRow({ label, v, t, color }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-white/45">{Math.round(v)} / {t} g</span>
      </div>
      <Bar value={v} max={t} color={color} height={9} />
    </div>
  )
}

function lastNDays(n) {
  const out = []
  const d = new Date()
  for (let i = 0; i < n; i++) { out.push(todayKey(d)); d.setDate(d.getDate() - 1) }
  return out
}
function consistencyStreak(consistency) {
  let s = 0
  const d = new Date()
  for (let i = 0; i < 200; i++) {
    const k = todayKey(d)
    if (consistency[k]?.hitNutrition) s++
    else if (i !== 0) break
    d.setDate(d.getDate() - 1)
  }
  return s
}
