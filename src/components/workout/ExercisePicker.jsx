import { useState } from 'react'
import { Search, Plus } from 'lucide-react'
import Sheet from '../ui/Sheet'
import { EXERCISE_LIBRARY } from '../../data/exercises'

const GROUPS = ['All', 'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core']

// Bottom-sheet exercise library picker.
export default function ExercisePicker({ open, onClose, onPick }) {
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('All')

  const list = EXERCISE_LIBRARY.filter(
    (e) =>
      (group === 'All' || e.group === group) &&
      e.name.toLowerCase().includes(q.toLowerCase())
  )

  return (
    <Sheet open={open} onClose={onClose} title="Add Exercise">
      <div className="relative mb-3">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search exercises"
          className="input pl-11"
        />
      </div>
      <div className="no-scrollbar -mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
        {GROUPS.map((g) => (
          <button key={g} onClick={() => setGroup(g)}
            className={'whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition ' +
              (group === g ? 'bg-brand-500 text-white' : 'bg-white/8 text-white/55')}>
            {g}
          </button>
        ))}
      </div>
      <div className="space-y-2 pb-2">
        {list.map((e) => (
          <button key={e.id} onClick={() => { onPick(e.id); onClose() }}
            className="flex w-full items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-left active:scale-[0.98] transition">
            <div>
              <p className="font-semibold">{e.name}</p>
              <p className="text-xs text-white/40">{e.group}</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/20 text-brand-400">
              <Plus size={18} />
            </span>
          </button>
        ))}
        {list.length === 0 && (
          <p className="py-8 text-center text-white/40">No exercises found.</p>
        )}
      </div>
    </Sheet>
  )
}
