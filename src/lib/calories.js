// Mifflin-St Jeor BMR + activity multipliers -> maintenance / cut / bulk.

const ACTIVITY = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
}

export const ACTIVITY_OPTIONS = [
  { id: 'sedentary', label: 'Sedentary', hint: 'Little / no exercise' },
  { id: 'light', label: 'Light', hint: '1–3 days / week' },
  { id: 'moderate', label: 'Moderate', hint: '3–5 days / week' },
  { id: 'active', label: 'Active', hint: '6–7 days / week' },
  { id: 'athlete', label: 'Athlete', hint: 'Hard daily training' },
]

// heightCm, weightKg, age, sex: 'male' | 'female', activity key
export function computeCalories({ heightCm, weightKg, age, sex, activity }) {
  const h = Number(heightCm) || 0
  const w = Number(weightKg) || 0
  const a = Number(age) || 0
  const s = sex === 'female' ? -161 : 5
  const bmr = 10 * w + 6.25 * h - 5 * a + s
  const maintenance = Math.round(bmr * (ACTIVITY[activity] || 1.55))

  // ~20% deficit / surplus => roughly 1 lb / week of change.
  const cut = Math.round(maintenance * 0.8)
  const bulk = Math.round(maintenance * 1.12)

  return {
    bmr: Math.round(bmr),
    maintenance,
    cut,
    bulk,
    cutRate: estLbsPerWeek(maintenance - cut),
    bulkRate: estLbsPerWeek(bulk - maintenance),
  }
}

// 3500 kcal ≈ 1 lb. Returns lbs/week (positive number).
function estLbsPerWeek(dailyDelta) {
  return Math.round(((dailyDelta * 7) / 3500) * 10) / 10
}

// Suggested macro split for a calorie target & bodyweight.
// proteinPerLb default 1g/lb, fat ~25% kcal, rest carbs.
export function suggestMacros(calories, weightLb, goal = 'maintain') {
  const proteinPerLb = goal === 'cut' ? 1.1 : 1.0
  const protein = Math.round((Number(weightLb) || 180) * proteinPerLb)
  const fat = Math.round((calories * 0.25) / 9)
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4))
  return { protein, carbs, fat }
}

export const kgToLb = (kg) => Math.round(kg * 2.20462 * 10) / 10
export const lbToKg = (lb) => Math.round((lb / 2.20462) * 10) / 10
