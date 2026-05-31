import { useState } from 'react'
import { Reorder, motion, AnimatePresence } from 'framer-motion'
import {
  Play, Plus, Timer, Check, Trash2, GripVertical, ChevronDown,
  Calendar, ClipboardList, X, NotebookPen,
} from 'lucide-react'
import Page from '../components/layout/Page'
import Header from '../components/ui/Header'
import RestTimer from '../components/workout/RestTimer'
import ExercisePicker from '../components/workout/ExercisePicker'
import { useStore } from '../store/useStore'
import { exerciseById } from '../data/exercises'
import { uid, relativeDay, DOW } from '../lib/utils'

export default function Workout() {
  const { splits, history, logWorkout, deleteWorkout } = useStore()
  const [active, setActive] = useState(null) // active session object or null
  const [picker, setPicker] = useState(false)
  const [timer, setTimer] = useState(false)

  const split = splits.find((s) => s.active) || splits[0]
  const dow = new Date().getDay()
  const planned = split?.days.find((d) => d.dow === dow)

  // ---- start helpers ----
  const newExercise = (exerciseId) => ({
    id: uid(),
    exerciseId,
    sets: [{ id: uid(), weight: '', reps: '', rpe: 8, done: false }],
  })

  const startEmpty = () => setActive({ name: 'Quick Workout', notes: '', exercises: [] })
  const startPlanned = () =>
    setActive({
      name: (planned?.label || 'Workout') + ' Day',
      notes: '',
      exercises: (planned?.exercises || []).map(newExercise),
    })

  const addExercise = (exerciseId) =>
    setActive((s) => ({ ...s, exercises: [...s.exercises, newExercise(exerciseId)] }))

  const finish = () => {
    const cleaned = {
      ...active,
      exercises: active.exercises
        .map((ex) => ({
          ...ex,
          sets: ex.sets
            .filter((st) => st.done && st.reps)
            .map((st) => ({ ...st, weight: Number(st.weight) || 0, reps: Number(st.reps) || 0 })),
        }))
        .filter((ex) => ex.sets.length > 0),
      durationMin: 45,
    }
    if (cleaned.exercises.length) logWorkout(cleaned)
    setActive(null)
  }

  if (active) {
    return (
      <ActiveSession
        session={active}
        setSession={setActive}
        onAdd={() => setPicker(true)}
        onTimer={() => setTimer(true)}
        onFinish={finish}
        onCancel={() => setActive(null)}
        picker={picker}
        setPicker={setPicker}
        addExercise={addExercise}
        timer={timer}
        setTimer={setTimer}
      />
    )
  }

  return (
    <Page>
      <Header eyebrow="Train" title="Workout" />

      {/* Today's plan */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card-glow overflow-hidden p-5 mb-4">
        <p className="section-title mb-1">Today · {DOW[dow]}</p>
        <h2 className="text-2xl font-extrabold mb-1">
          {planned && planned.label !== 'Rest' ? planned.label + ' Day' : 'Rest / Open Gym'}
        </h2>
        {planned && planned.exercises.length > 0 && (
          <p className="text-sm text-white/45 mb-4">
            {planned.exercises.map((id) => exerciseById(id)?.name).filter(Boolean).join(' · ')}
          </p>
        )}
        <div className="flex gap-2">
          <button onClick={startPlanned} className="btn-primary flex-1">
            <Play size={18} fill="currentColor" /> Start
          </button>
          <button onClick={startEmpty} className="btn-ghost">
            <Plus size={18} /> Empty
          </button>
        </div>
      </motion.div>

      {/* Split / planner */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <SplitCard split={split} />
        <PlannerCard split={split} />
      </div>

      {/* History */}
      <p className="section-title mb-3">Recent</p>
      <div className="space-y-3">
        {history.slice(0, 8).map((h) => (
          <motion.div key={h.id} layout className="card flex items-center justify-between p-4">
            <div>
              <p className="font-bold">{h.name}</p>
              <p className="text-xs text-white/40">
                {relativeDay(h.completedAt)} · {h.exercises.length} exercises · {h.durationMin || 45} min
              </p>
            </div>
            <button onClick={() => deleteWorkout(h.id)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-white/40 active:scale-90">
              <Trash2 size={16} />
            </button>
          </motion.div>
        ))}
      </div>

      <RestTimer open={timer} onClose={() => setTimer(false)} />
    </Page>
  )
}

/* ------------------------------------------------------------------ */
/* Split + planner summary cards                                       */
/* ------------------------------------------------------------------ */
function SplitCard({ split }) {
  return (
    <div className="card p-4">
      <div className="mb-2 flex items-center gap-1.5 text-brand-400">
        <ClipboardList size={16} /><span className="text-xs font-bold uppercase tracking-wider">Split</span>
      </div>
      <p className="font-bold leading-tight">{split?.name || 'No split'}</p>
      <p className="mt-1 text-xs text-white/40">{split?.days.filter((d) => d.label !== 'Rest').length || 0} training days</p>
    </div>
  )
}

function PlannerCard({ split }) {
  return (
    <div className="card p-4">
      <div className="mb-2 flex items-center gap-1.5 text-accent-cyan">
        <Calendar size={16} /><span className="text-xs font-bold uppercase tracking-wider">Week</span>
      </div>
      <div className="flex justify-between">
        {split?.days
          .slice()
          .sort((a, b) => ((a.dow + 6) % 7) - ((b.dow + 6) % 7))
          .map((d) => (
            <div key={d.dow} className="flex flex-col items-center gap-1">
              <span className="text-[9px] text-white/35">{DOW[d.dow][0]}</span>
              <span className={'h-2 w-2 rounded-full ' + (d.label === 'Rest' ? 'bg-white/15' : 'bg-brand-500')} />
            </div>
          ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Active workout session                                              */
/* ------------------------------------------------------------------ */
function ActiveSession({ session, setSession, onAdd, onFinish, onCancel, picker, setPicker, addExercise, timer, setTimer }) {
  const setExercises = (exs) => setSession((s) => ({ ...s, exercises: typeof exs === 'function' ? exs(s.exercises) : exs }))

  const totalSets = session.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0)

  return (
    <Page>
      <div className="flex items-center justify-between pt-2 pb-4">
        <div>
          <p className="text-brand-400 text-xs font-bold uppercase tracking-[0.18em]">Live Session</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{session.name}</h1>
          <p className="text-sm text-white/40 mt-0.5">{totalSets} sets completed</p>
        </div>
        <button onClick={onCancel} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/8 text-white/60 active:scale-90">
          <X size={20} />
        </button>
      </div>

      <Reorder.Group axis="y" values={session.exercises} onReorder={setExercises} className="space-y-3">
        {session.exercises.map((ex) => (
          <ExerciseCard key={ex.id} ex={ex} setExercises={setExercises} onRest={() => setTimer(true)} />
        ))}
      </Reorder.Group>

      {session.exercises.length === 0 && (
        <div className="card mt-2 p-8 text-center">
          <p className="text-white/40">No exercises yet.</p>
          <p className="text-sm text-white/30">Tap “Add Exercise” to begin.</p>
        </div>
      )}

      {/* Notes */}
      <div className="card mt-3 p-4">
        <div className="mb-2 flex items-center gap-1.5 text-white/50">
          <NotebookPen size={15} /><span className="text-xs font-bold uppercase tracking-wider">Notes</span>
        </div>
        <textarea
          value={session.notes}
          onChange={(e) => setSession((s) => ({ ...s, notes: e.target.value }))}
          placeholder="How did it feel? Energy, pumps, tweaks…"
          rows={2}
          className="input resize-none"
        />
      </div>

      <button onClick={onAdd} className="btn-ghost mt-3 w-full">
        <Plus size={18} /> Add Exercise
      </button>

      {/* Sticky action bar */}
      <div className="fixed left-1/2 z-30 flex w-full max-w-[480px] -translate-x-1/2 gap-2 px-5"
        style={{ bottom: 'calc(var(--nav-h) + env(safe-area-inset-bottom, 0px) + 14px)' }}>
        <button onClick={() => setTimer(true)} className="btn-ghost flex-1 bg-ink-800/90 backdrop-blur-xl">
          <Timer size={18} /> Rest
        </button>
        <button onClick={onFinish} className="btn-primary flex-1">
          <Check size={18} /> Finish
        </button>
      </div>

      <ExercisePicker open={picker} onClose={() => setPicker(false)} onPick={addExercise} />
      <RestTimer open={timer} onClose={() => setTimer(false)} />
    </Page>
  )
}

function ExerciseCard({ ex, setExercises, onRest }) {
  const [open, setOpen] = useState(true)
  const def = exerciseById(ex.exerciseId)

  const update = (fn) => setExercises((list) => list.map((e) => (e.id === ex.id ? fn(e) : e)))
  const remove = () => setExercises((list) => list.filter((e) => e.id !== ex.id))

  const addSet = () =>
    update((e) => {
      const last = e.sets[e.sets.length - 1]
      return { ...e, sets: [...e.sets, { id: uid(), weight: last?.weight || '', reps: last?.reps || '', rpe: 8, done: false }] }
    })
  const updateSet = (sid, patch) =>
    update((e) => ({ ...e, sets: e.sets.map((s) => (s.id === sid ? { ...s, ...patch } : s)) }))
  const removeSet = (sid) =>
    update((e) => ({ ...e, sets: e.sets.filter((s) => s.id !== sid) }))

  const toggleDone = (sid, done) => {
    updateSet(sid, { done })
    if (done && navigator.vibrate) navigator.vibrate(20)
    if (done) onRest()
  }

  return (
    <Reorder.Item value={ex} className="card overflow-hidden">
      <div className="flex items-center gap-2 p-4">
        <GripVertical size={18} className="text-white/25 cursor-grab active:cursor-grabbing" />
        <button onClick={() => setOpen((o) => !o)} className="flex flex-1 items-center justify-between text-left">
          <div>
            <p className="font-bold">{def?.name || 'Exercise'}</p>
            <p className="text-xs text-white/40">{def?.group} · {ex.sets.length} sets</p>
          </div>
          <ChevronDown size={18} className={'text-white/40 transition ' + (open ? 'rotate-180' : '')} />
        </button>
        <button onClick={remove} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/35 active:scale-90">
          <Trash2 size={15} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-4 pb-4">
              <div className="mb-2 grid grid-cols-[28px_1fr_1fr_44px] items-center gap-2 px-1 text-[10px] font-bold uppercase tracking-wider text-white/35">
                <span>Set</span><span>Weight</span><span>Reps</span><span className="text-center">Done</span>
              </div>
              <div className="space-y-2">
                {ex.sets.map((s, i) => (
                  <div key={s.id} className={'grid grid-cols-[28px_1fr_1fr_44px] items-center gap-2 rounded-2xl px-2 py-1.5 transition ' + (s.done ? 'bg-brand-500/15' : 'bg-white/4')}>
                    <span className="text-center text-sm font-bold text-white/50">{i + 1}</span>
                    <input inputMode="decimal" value={s.weight} onChange={(e) => updateSet(s.id, { weight: e.target.value })}
                      placeholder="—" className="rounded-xl bg-ink-700/60 py-2 text-center text-base font-semibold outline-none focus:bg-ink-700" />
                    <input inputMode="numeric" value={s.reps} onChange={(e) => updateSet(s.id, { reps: e.target.value })}
                      placeholder="—" className="rounded-xl bg-ink-700/60 py-2 text-center text-base font-semibold outline-none focus:bg-ink-700" />
                    <button onClick={() => toggleDone(s.id, !s.done)}
                      className={'mx-auto flex h-9 w-9 items-center justify-center rounded-full transition active:scale-90 ' + (s.done ? 'bg-brand-gradient text-ink-950' : 'bg-white/8 text-white/40')}>
                      <Check size={16} strokeWidth={3} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <button onClick={addSet} className="flex-1 rounded-xl bg-white/6 py-2 text-sm font-semibold text-white/70 active:scale-[0.98]">
                  + Add Set
                </button>
                {ex.sets.length > 1 && (
                  <button onClick={() => removeSet(ex.sets[ex.sets.length - 1].id)} className="rounded-xl bg-white/6 px-4 py-2 text-sm font-semibold text-white/50 active:scale-[0.98]">
                    Remove
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  )
}
