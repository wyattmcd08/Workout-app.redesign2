import { uid, todayKey } from '../lib/utils'

const DAY = 8.64e7
const now = Date.now()

// Helper to build a completed session N days ago
const session = (daysAgo, name, exercises) => ({
  id: uid(),
  name,
  completedAt: now - daysAgo * DAY,
  durationMin: 48 + Math.round(Math.random() * 20),
  exercises,
})

const ex = (exerciseId, base, n = 4, reps = 8) => ({
  id: uid(),
  exerciseId,
  sets: Array.from({ length: n }, (_, i) => ({
    id: uid(),
    weight: base + i * 0,
    reps,
    rpe: 7 + Math.min(2, i * 0.5),
    done: true,
  })),
})

export const SEED = {
  profile: {
    name: 'Wyatt',
    sex: 'male',
    age: 26,
    heightCm: 180,
    weightKg: 84,
    activity: 'moderate',
    goal: 'cut',
    streak: 6,
  },

  nutritionTargets: {
    calories: 2450,
    protein: 200,
    carbs: 240,
    fat: 70,
  },

  // Featured PRs on the overload page
  featuredPRs: ['bench_press', 'deadlift', 'back_squat'],

  // Personal records (best e1RM per exercise)
  prs: {
    bench_press: { weight: 245, reps: 1, date: now - 9 * DAY },
    deadlift: { weight: 405, reps: 1, date: now - 16 * DAY },
    back_squat: { weight: 335, reps: 1, date: now - 5 * DAY },
    ohp: { weight: 145, reps: 1, date: now - 21 * DAY },
    barbell_row: { weight: 205, reps: 3, date: now - 12 * DAY },
  },

  // Workout split / planner
  splits: [
    {
      id: 'ppl',
      name: 'Push / Pull / Legs',
      active: true,
      days: [
        { dow: 1, label: 'Push', exercises: ['bench_press', 'incline_db_press', 'ohp', 'lateral_raise', 'tricep_pushdown'] },
        { dow: 2, label: 'Pull', exercises: ['deadlift', 'pullup', 'barbell_row', 'face_pull', 'barbell_curl'] },
        { dow: 3, label: 'Legs', exercises: ['back_squat', 'rdl', 'leg_press', 'leg_curl', 'calf_raise'] },
        { dow: 4, label: 'Rest', exercises: [] },
        { dow: 5, label: 'Push', exercises: ['incline_db_press', 'ohp', 'cable_fly', 'lateral_raise', 'skullcrusher'] },
        { dow: 6, label: 'Pull', exercises: ['pullup', 'seated_row', 'lat_pulldown', 'rear_delt_fly', 'incline_curl'] },
        { dow: 0, label: 'Legs', exercises: ['back_squat', 'leg_press', 'leg_extension', 'leg_curl', 'hip_thrust'] },
      ],
    },
  ],

  // Workout history (drives fatigue + overload charts)
  history: [
    session(0, 'Push Day', [ex('bench_press', 225), ex('incline_db_press', 80), ex('ohp', 135, 3), ex('lateral_raise', 25, 4, 14), ex('tricep_pushdown', 60, 3, 12)]),
    session(2, 'Legs', [ex('back_squat', 315), ex('rdl', 245), ex('leg_press', 450, 4, 10), ex('leg_curl', 110, 3, 12), ex('calf_raise', 200, 4, 15)]),
    session(4, 'Pull', [ex('deadlift', 385, 3, 5), ex('pullup', 25, 4, 8), ex('barbell_row', 195), ex('face_pull', 50, 3, 15), ex('barbell_curl', 95, 3, 10)]),
    session(7, 'Push Day', [ex('bench_press', 220), ex('incline_db_press', 75), ex('ohp', 130, 3), ex('lateral_raise', 22.5, 4, 14)]),
    session(9, 'Legs', [ex('back_squat', 305), ex('rdl', 235), ex('leg_press', 430, 4, 10), ex('leg_curl', 105, 3, 12)]),
    session(11, 'Pull', [ex('deadlift', 375, 3, 5), ex('pullup', 22.5, 4, 8), ex('barbell_row', 185)]),
    session(14, 'Push Day', [ex('bench_press', 215), ex('incline_db_press', 72.5), ex('ohp', 125, 3)]),
    session(18, 'Legs', [ex('back_squat', 295), ex('rdl', 225), ex('leg_press', 410, 4, 10)]),
    session(21, 'Pull', [ex('deadlift', 365, 3, 5), ex('pullup', 20, 4, 8), ex('barbell_row', 175)]),
  ],

  // Body / progress tracking
  bodyLog: Array.from({ length: 12 }, (_, i) => ({
    id: uid(),
    date: now - (33 - i * 3) * DAY,
    weightLb: 192 - i * 0.7 + (Math.random() - 0.5),
    bodyFat: 17.5 - i * 0.18,
  })),

  measurements: {
    chest: 44, arms: 16.2, waist: 33, thighs: 24.5, shoulders: 50,
  },

  photos: [],

  goals: [
    { id: uid(), label: 'Cut to 12% body fat', target: 12, current: 15.3, unit: '%', metric: 'bodyFat' },
    { id: uid(), label: 'Bench 275', target: 275, current: 245, unit: 'lb', metric: 'bench' },
  ],

  // Nutrition food log keyed by date -> meals
  foodLog: {
    [todayKey()]: {
      breakfast: [
        { id: uid(), name: 'Egg whites + oats', cal: 420, protein: 38, carbs: 52, fat: 6 },
        { id: uid(), name: 'Greek yogurt', cal: 150, protein: 20, carbs: 9, fat: 4 },
      ],
      lunch: [
        { id: uid(), name: 'Chicken rice bowl', cal: 620, protein: 52, carbs: 70, fat: 14 },
      ],
      dinner: [],
      snacks: [
        { id: uid(), name: 'Protein shake', cal: 180, protein: 35, carbs: 5, fat: 2 },
      ],
    },
  },

  // Peptide protocols
  peptides: [
    {
      id: uid(),
      compound: 'BPC-157',
      vialMg: 5,
      bacWaterMl: 2,
      doseMcg: 250,
      frequency: 'Daily',
      timeOfDay: '08:00',
      notes: 'AM, subcutaneous near injury site.',
      active: true,
    },
    {
      id: uid(),
      compound: 'Ipamorelin',
      vialMg: 10,
      bacWaterMl: 2,
      doseMcg: 300,
      frequency: 'Daily',
      timeOfDay: '22:00',
      notes: 'Pre-bed on empty stomach.',
      active: true,
    },
  ],

  // consistency log: date -> { workedOut, hitNutrition }
  consistency: buildConsistency(),
}

function buildConsistency() {
  const out = {}
  for (let i = 0; i < 84; i++) {
    const d = new Date(now - i * DAY)
    const key = todayKey(d)
    const workedOut = Math.random() > 0.42
    out[key] = {
      workedOut,
      hitNutrition: Math.random() > 0.35,
    }
  }
  return out
}
