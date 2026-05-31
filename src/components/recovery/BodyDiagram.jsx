import { motion } from 'framer-motion'
import { fatigueColor } from '../../lib/fatigue'

// Stylized anatomical body map. Each muscle is a path keyed by muscle id so the
// recovery engine can tint it (cool = fresh, warm = fatigued).
// Two mirrored sides are drawn for paired muscles.

const BASE = 'rgba(255,255,255,0.06)'
const STROKE = 'rgba(255,255,255,0.10)'

function Muscle({ id, d, fatigue, onSelect, selected }) {
  const f = fatigue[id] ?? 0
  return (
    <motion.path
      d={d}
      onClick={() => onSelect?.(id)}
      stroke={selected === id ? '#fff' : STROKE}
      strokeWidth={selected === id ? 1.6 : 0.8}
      initial={{ fill: BASE }}
      animate={{ fill: f > 4 ? fatigueColor(f) : BASE, fillOpacity: f > 4 ? 0.55 + (f / 100) * 0.4 : 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      style={{ cursor: 'pointer' }}
    />
  )
}

export function BodyFront({ fatigue, onSelect, selected }) {
  const p = (id, d) => <Muscle id={id} d={d} fatigue={fatigue} onSelect={onSelect} selected={selected} />
  return (
    <svg viewBox="0 0 200 460" className="h-full w-full">
      {/* silhouette */}
      <g fill="rgba(255,255,255,0.03)" stroke={STROKE} strokeWidth="0.8">
        <ellipse cx="100" cy="34" rx="20" ry="23" />
        <path d="M78 56 q22 10 44 0 l8 6 q14 6 16 26 l-6 50 -10 6 -4 -40 -2 70 q-4 60 -10 120 l-4 84 -14 0 -6 -110 -6 110 -14 0 -4 -84 q-6 -60 -10 -120 l-2 -70 -4 40 -10 -6 -6 -50 q2 -20 16 -26 z" />
        {/* arms */}
        <path d="M58 70 q-16 6 -20 40 l-8 64 -2 40 10 2 8 -40 12 -56 z" />
        <path d="M142 70 q16 6 20 40 l8 64 2 40 -10 2 -8 -40 -12 -56 z" />
      </g>

      {/* chest */}
      {p('chest', 'M82 92 q-18 2 -20 22 q0 14 20 16 q14 0 16 -14 l0 -22 z')}
      {p('chest', 'M118 92 q18 2 20 22 q0 14 -20 16 q-14 0 -16 -14 l0 -22 z')}
      {/* front delts */}
      {p('front_delts', 'M62 86 q-14 2 -18 22 q10 6 22 2 q4 -14 -4 -24 z')}
      {p('front_delts', 'M138 86 q14 2 18 22 q-10 6 -22 2 q-4 -14 4 -24 z')}
      {/* abs */}
      {p('abs', 'M88 132 l24 0 q4 30 -2 64 q-10 8 -20 0 q-6 -34 -2 -64 z')}
      {/* obliques */}
      {p('obliques', 'M80 138 q-8 24 -2 50 q8 6 10 -2 l-2 -50 z')}
      {p('obliques', 'M120 138 q8 24 2 50 q-8 6 -10 -2 l2 -50 z')}
      {/* biceps */}
      {p('biceps', 'M50 112 q-8 2 -10 26 l-2 30 q10 4 16 -2 l4 -30 z')}
      {p('biceps', 'M150 112 q8 2 10 26 l2 30 q-10 4 -16 -2 l-4 -30 z')}
      {/* forearms */}
      {p('forearms', 'M38 172 q-4 24 -8 44 q8 4 14 0 l6 -42 z')}
      {p('forearms', 'M162 172 q4 24 8 44 q-8 4 -14 0 l-6 -42 z')}
      {/* quads */}
      {p('quads', 'M84 262 q-8 40 -10 86 q10 6 18 0 q4 -44 6 -86 z')}
      {p('quads', 'M116 262 q8 40 10 86 q-10 6 -18 0 q-4 -44 -6 -86 z')}
      {/* calves */}
      {p('calves', 'M82 372 q-4 32 -6 56 q8 4 14 0 l2 -56 z')}
      {p('calves', 'M118 372 q4 32 6 56 q-8 4 -14 0 l-2 -56 z')}
    </svg>
  )
}

export function BodyBack({ fatigue, onSelect, selected }) {
  const p = (id, d) => <Muscle id={id} d={d} fatigue={fatigue} onSelect={onSelect} selected={selected} />
  return (
    <svg viewBox="0 0 200 460" className="h-full w-full">
      <g fill="rgba(255,255,255,0.03)" stroke={STROKE} strokeWidth="0.8">
        <ellipse cx="100" cy="34" rx="20" ry="23" />
        <path d="M78 56 q22 10 44 0 l8 6 q14 6 16 26 l-6 50 -10 6 -4 -40 -2 70 q-4 60 -10 120 l-4 84 -14 0 -6 -110 -6 110 -14 0 -4 -84 q-6 -60 -10 -120 l-2 -70 -4 40 -10 -6 -6 -50 q2 -20 16 -26 z" />
        <path d="M58 70 q-16 6 -20 40 l-8 64 -2 40 10 2 8 -40 12 -56 z" />
        <path d="M142 70 q16 6 20 40 l8 64 2 40 -10 2 -8 -40 -12 -56 z" />
      </g>

      {/* traps */}
      {p('traps', 'M80 64 q20 -8 40 0 q4 12 -6 24 q-14 8 -28 0 q-10 -12 -6 -24 z')}
      {/* rear delts */}
      {p('rear_delts', 'M62 86 q-14 2 -18 22 q10 6 22 2 q4 -14 -4 -24 z')}
      {p('rear_delts', 'M138 86 q14 2 18 22 q-10 6 -22 2 q-4 -14 4 -24 z')}
      {/* upper back */}
      {p('upper_back', 'M80 92 q20 -4 40 0 l-2 30 q-18 6 -36 0 z')}
      {/* lats */}
      {p('lats', 'M76 122 q-12 8 -14 34 q14 10 22 2 l2 -36 z')}
      {p('lats', 'M124 122 q12 8 14 34 q-14 10 -22 2 l-2 -36 z')}
      {/* lower back */}
      {p('lower_back', 'M86 160 l28 0 q4 24 -2 40 q-12 6 -24 0 q-6 -16 -2 -40 z')}
      {/* triceps */}
      {p('triceps', 'M50 112 q-8 2 -10 26 l-2 30 q10 4 16 -2 l4 -30 z')}
      {p('triceps', 'M150 112 q8 2 10 26 l2 30 q-10 4 -16 -2 l-4 -30 z')}
      {/* forearms */}
      {p('forearms', 'M38 172 q-4 24 -8 44 q8 4 14 0 l6 -42 z')}
      {p('forearms', 'M162 172 q4 24 8 44 q-8 4 -14 0 l-6 -42 z')}
      {/* glutes */}
      {p('glutes', 'M84 210 q-10 14 -8 34 q12 10 22 2 q2 -22 0 -36 z')}
      {p('glutes', 'M116 210 q10 14 8 34 q-12 10 -22 2 q-2 -22 0 -36 z')}
      {/* hamstrings */}
      {p('hamstrings', 'M84 262 q-8 40 -10 86 q10 6 18 0 q4 -44 6 -86 z')}
      {p('hamstrings', 'M116 262 q8 40 10 86 q-10 6 -18 0 q-4 -44 -6 -86 z')}
      {/* calves */}
      {p('calves', 'M82 372 q-4 32 -6 56 q8 4 14 0 l2 -56 z')}
      {p('calves', 'M118 372 q4 32 6 56 q-8 4 -14 0 l-2 -56 z')}
    </svg>
  )
}
