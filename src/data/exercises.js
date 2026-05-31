// Master exercise library. Each exercise maps to the primary + secondary
// muscles it loads — this drives the fatigue/recovery engine.

export const MUSCLES = [
  { id: 'chest', label: 'Chest' },
  { id: 'front_delts', label: 'Front Delts' },
  { id: 'side_delts', label: 'Side Delts' },
  { id: 'rear_delts', label: 'Rear Delts' },
  { id: 'biceps', label: 'Biceps' },
  { id: 'triceps', label: 'Triceps' },
  { id: 'forearms', label: 'Forearms' },
  { id: 'abs', label: 'Abs' },
  { id: 'obliques', label: 'Obliques' },
  { id: 'traps', label: 'Traps' },
  { id: 'lats', label: 'Lats' },
  { id: 'upper_back', label: 'Upper Back' },
  { id: 'lower_back', label: 'Lower Back' },
  { id: 'glutes', label: 'Glutes' },
  { id: 'quads', label: 'Quads' },
  { id: 'hamstrings', label: 'Hamstrings' },
  { id: 'calves', label: 'Calves' },
]

export const MUSCLE_GROUPS = {
  Chest: ['chest'],
  Back: ['lats', 'upper_back', 'lower_back', 'traps'],
  Shoulders: ['front_delts', 'side_delts', 'rear_delts'],
  Arms: ['biceps', 'triceps', 'forearms'],
  Legs: ['quads', 'hamstrings', 'glutes', 'calves'],
  Core: ['abs', 'obliques'],
}

// primary = full load, secondary = partial load (weighted in fatigue calc)
export const EXERCISE_LIBRARY = [
  { id: 'bench_press', name: 'Barbell Bench Press', group: 'Chest', primary: ['chest', 'front_delts'], secondary: ['triceps'] },
  { id: 'incline_db_press', name: 'Incline DB Press', group: 'Chest', primary: ['chest', 'front_delts'], secondary: ['triceps'] },
  { id: 'cable_fly', name: 'Cable Fly', group: 'Chest', primary: ['chest'], secondary: ['front_delts'] },
  { id: 'pushup', name: 'Push-Up', group: 'Chest', primary: ['chest'], secondary: ['triceps', 'front_delts'] },

  { id: 'deadlift', name: 'Conventional Deadlift', group: 'Back', primary: ['lower_back', 'glutes', 'hamstrings'], secondary: ['traps', 'lats', 'forearms'] },
  { id: 'pullup', name: 'Pull-Up', group: 'Back', primary: ['lats', 'upper_back'], secondary: ['biceps', 'forearms'] },
  { id: 'barbell_row', name: 'Barbell Row', group: 'Back', primary: ['lats', 'upper_back'], secondary: ['biceps', 'rear_delts'] },
  { id: 'lat_pulldown', name: 'Lat Pulldown', group: 'Back', primary: ['lats'], secondary: ['biceps', 'upper_back'] },
  { id: 'seated_row', name: 'Seated Cable Row', group: 'Back', primary: ['upper_back', 'lats'], secondary: ['biceps'] },

  { id: 'ohp', name: 'Overhead Press', group: 'Shoulders', primary: ['front_delts', 'side_delts'], secondary: ['triceps'] },
  { id: 'lateral_raise', name: 'Lateral Raise', group: 'Shoulders', primary: ['side_delts'], secondary: [] },
  { id: 'rear_delt_fly', name: 'Rear Delt Fly', group: 'Shoulders', primary: ['rear_delts'], secondary: ['upper_back'] },
  { id: 'face_pull', name: 'Face Pull', group: 'Shoulders', primary: ['rear_delts'], secondary: ['traps', 'upper_back'] },

  { id: 'barbell_curl', name: 'Barbell Curl', group: 'Arms', primary: ['biceps'], secondary: ['forearms'] },
  { id: 'incline_curl', name: 'Incline DB Curl', group: 'Arms', primary: ['biceps'], secondary: [] },
  { id: 'tricep_pushdown', name: 'Tricep Pushdown', group: 'Arms', primary: ['triceps'], secondary: [] },
  { id: 'skullcrusher', name: 'Skullcrusher', group: 'Arms', primary: ['triceps'], secondary: [] },

  { id: 'back_squat', name: 'Barbell Back Squat', group: 'Legs', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'lower_back'] },
  { id: 'leg_press', name: 'Leg Press', group: 'Legs', primary: ['quads', 'glutes'], secondary: ['hamstrings'] },
  { id: 'rdl', name: 'Romanian Deadlift', group: 'Legs', primary: ['hamstrings', 'glutes'], secondary: ['lower_back'] },
  { id: 'leg_curl', name: 'Lying Leg Curl', group: 'Legs', primary: ['hamstrings'], secondary: [] },
  { id: 'leg_extension', name: 'Leg Extension', group: 'Legs', primary: ['quads'], secondary: [] },
  { id: 'calf_raise', name: 'Standing Calf Raise', group: 'Legs', primary: ['calves'], secondary: [] },
  { id: 'hip_thrust', name: 'Hip Thrust', group: 'Legs', primary: ['glutes'], secondary: ['hamstrings'] },

  { id: 'hanging_raise', name: 'Hanging Leg Raise', group: 'Core', primary: ['abs'], secondary: ['obliques'] },
  { id: 'cable_crunch', name: 'Cable Crunch', group: 'Core', primary: ['abs'], secondary: [] },
  { id: 'russian_twist', name: 'Russian Twist', group: 'Core', primary: ['obliques'], secondary: ['abs'] },
]

export const exerciseById = (id) => EXERCISE_LIBRARY.find((e) => e.id === id)
