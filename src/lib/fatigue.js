import { MUSCLES, exerciseById } from '../data/exercises'

// ---------------------------------------------------------------------------
// Scientifically-inspired fatigue / recovery model.
//
// Each logged set adds an acute fatigue impulse to the muscles it loads.
// Fatigue then decays exponentially toward 0 with a per-muscle recovery
// half-life (larger muscles recover slower). The visible "fatigue %" is the
// remaining fatigue at the current moment. Readiness = 100 - fatigue.
// ---------------------------------------------------------------------------

// Recovery half-life (hours) per muscle — bigger muscles take longer.
const HALF_LIFE = {
  chest: 40, lats: 44, upper_back: 40, lower_back: 52,
  quads: 50, hamstrings: 48, glutes: 46,
  front_delts: 34, side_delts: 30, rear_delts: 28,
  biceps: 30, triceps: 30, forearms: 26,
  abs: 24, obliques: 24, traps: 36, calves: 28,
}

const DEFAULT_HALF_LIFE = 38
const SECONDARY_WEIGHT = 0.4

// Fatigue contributed by a single hard working set (before muscle role weight).
// Heavier relative loads & higher reps drive more fatigue.
function setImpulse(set) {
  const reps = Number(set.reps) || 0
  const rpe = Number(set.rpe) || 8
  // Effective reps near failure matter most; scale ~ reps * intensity.
  const effort = Math.min(1.15, rpe / 10)
  return Math.min(14, (reps * 0.7 + 4) * effort)
}

// Build per-muscle fatigue from a list of workout sessions.
// sessions: [{ completedAt: ms, exercises: [{ exerciseId, sets: [{reps,rpe,weight}] }] }]
export function computeFatigue(sessions, now = Date.now()) {
  const fatigue = {}
  MUSCLES.forEach((m) => (fatigue[m.id] = 0))

  for (const session of sessions || []) {
    const t = session.completedAt
    if (!t) continue
    const hours = Math.max(0, (now - t) / 3.6e6)

    for (const ex of session.exercises || []) {
      const def = exerciseById(ex.exerciseId)
      if (!def) continue
      const working = (ex.sets || []).filter((s) => s.done !== false)
      const raw = working.reduce((acc, s) => acc + setImpulse(s), 0)
      if (raw <= 0) continue

      const apply = (muscleId, weight) => {
        const hl = HALF_LIFE[muscleId] ?? DEFAULT_HALF_LIFE
        const decay = Math.pow(0.5, hours / hl)
        fatigue[muscleId] += raw * weight * decay
      }
      def.primary.forEach((m) => apply(m, 1))
      def.secondary.forEach((m) => apply(m, SECONDARY_WEIGHT))
    }
  }

  // Normalise to a 0–100 scale. ~45 raw fatigue points ≈ fully cooked.
  const pct = {}
  for (const m of MUSCLES) {
    pct[m.id] = Math.max(0, Math.min(100, Math.round((fatigue[m.id] / 45) * 100)))
  }
  return pct
}

// Estimated hours until a muscle is "ready" (< 15% fatigue).
export function recoveryHours(fatiguePct, muscleId) {
  const hl = HALF_LIFE[muscleId] ?? DEFAULT_HALF_LIFE
  const f = fatiguePct[muscleId] ?? 0
  if (f <= 15) return 0
  // f * 0.5^(h/hl) = 15  ->  h = hl * log2(f/15)
  return Math.round(hl * Math.log2(f / 15))
}

// Overall body readiness 0–100 (weighted toward larger muscles).
export function bodyReadiness(fatiguePct) {
  const vals = MUSCLES.map((m) => 100 - (fatiguePct[m.id] ?? 0))
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length
  return Math.round(avg)
}

// Fresh (low fatigue) -> cool cyan, fatigued (high) -> warm red.
export function fatigueColor(pct) {
  if (pct < 12) return '#39e6ff' // fresh / cyan
  if (pct < 30) return '#54f0c8'
  if (pct < 50) return '#c6ff4a' // moderate / lime
  if (pct < 70) return '#ffd23f'
  if (pct < 85) return '#ff7a45' // warm / orange
  return '#ff4d6d' // cooked / red
}

export function fatigueLabel(pct) {
  if (pct < 12) return 'Fresh'
  if (pct < 30) return 'Recovered'
  if (pct < 50) return 'Primed'
  if (pct < 70) return 'Worked'
  if (pct < 85) return 'Fatigued'
  return 'Cooked'
}
