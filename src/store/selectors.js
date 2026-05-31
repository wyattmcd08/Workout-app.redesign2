import { todayKey, sum } from '../lib/utils'

// Sum a day's food log into calorie + macro totals.
export function dayTotals(foodLog, dateKey = todayKey()) {
  const day = foodLog[dateKey]
  const empty = { cal: 0, protein: 0, carbs: 0, fat: 0, items: 0 }
  if (!day) return empty
  const all = [
    ...(day.breakfast || []),
    ...(day.lunch || []),
    ...(day.dinner || []),
    ...(day.snacks || []),
  ]
  return {
    cal: sum(all, (f) => f.cal),
    protein: sum(all, (f) => f.protein),
    carbs: sum(all, (f) => f.carbs),
    fat: sum(all, (f) => f.fat),
    items: all.length,
  }
}

// Estimated 1RM (Epley) for PR tracking.
export const e1rm = (weight, reps) =>
  Math.round((Number(weight) || 0) * (1 + (Number(reps) || 0) / 30))

// Best e1RM achieved per exercise across history.
export function bestE1rm(history, exerciseId) {
  let best = 0
  for (const s of history) {
    for (const ex of s.exercises || []) {
      if (ex.exerciseId !== exerciseId) continue
      for (const set of ex.sets || []) {
        best = Math.max(best, e1rm(set.weight, set.reps))
      }
    }
  }
  return best
}

// Time-series of estimated 1RM for an exercise (oldest -> newest).
export function e1rmSeries(history, exerciseId) {
  return [...history]
    .filter((s) => s.exercises?.some((e) => e.exerciseId === exerciseId))
    .sort((a, b) => a.completedAt - b.completedAt)
    .map((s) => {
      const ex = s.exercises.find((e) => e.exerciseId === exerciseId)
      const best = Math.max(...ex.sets.map((st) => e1rm(st.weight, st.reps)))
      return { date: s.completedAt, value: best }
    })
}

// Total volume (weight * reps) per session for an exercise.
export function volumeSeries(history, exerciseId) {
  return [...history]
    .filter((s) => s.exercises?.some((e) => e.exerciseId === exerciseId))
    .sort((a, b) => a.completedAt - b.completedAt)
    .map((s) => {
      const ex = s.exercises.find((e) => e.exerciseId === exerciseId)
      const vol = sum(ex.sets, (st) => (st.weight || 0) * (st.reps || 0))
      return { date: s.completedAt, value: vol }
    })
}

// Current workout streak (consecutive days back from today with a workout).
export function workoutStreak(consistency) {
  let streak = 0
  const d = new Date()
  for (let i = 0; i < 400; i++) {
    const key = todayKey(d)
    const day = consistency[key]
    if (day?.workedOut) streak++
    else if (i === 0) {
      // today not logged yet — don't break the streak, just skip
    } else break
    d.setDate(d.getDate() - 1)
  }
  return streak
}
