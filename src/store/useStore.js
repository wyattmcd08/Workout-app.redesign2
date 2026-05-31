import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SEED } from '../data/seed'
import { uid, todayKey } from '../lib/utils'

// Single persisted store. localStorage keeps everything offline-first so the
// PWA works with no network. (IndexedDB-grade durability isn't needed for this
// data volume; localStorage via zustand/persist is simpler & reliable.)
export const useStore = create(
  persist(
    (set, get) => ({
      ...SEED,

      // ---- Profile / targets ----
      updateProfile: (patch) =>
        set((s) => ({ profile: { ...s.profile, ...patch } })),
      setNutritionTargets: (t) =>
        set((s) => ({ nutritionTargets: { ...s.nutritionTargets, ...t } })),

      // ---- Workout history ----
      logWorkout: (session) =>
        set((s) => ({
          history: [
            { id: uid(), completedAt: Date.now(), ...session },
            ...s.history,
          ],
        })),
      deleteWorkout: (id) =>
        set((s) => ({ history: s.history.filter((h) => h.id !== id) })),

      // ---- Splits / planner ----
      addSplit: (split) =>
        set((s) => ({ splits: [...s.splits, { id: uid(), ...split }] })),
      updateSplit: (id, patch) =>
        set((s) => ({
          splits: s.splits.map((sp) => (sp.id === id ? { ...sp, ...patch } : sp)),
        })),
      setActiveSplit: (id) =>
        set((s) => ({
          splits: s.splits.map((sp) => ({ ...sp, active: sp.id === id })),
        })),

      // ---- PRs ----
      setPR: (exerciseId, pr) =>
        set((s) => ({ prs: { ...s.prs, [exerciseId]: pr } })),
      setFeaturedPRs: (ids) => set({ featuredPRs: ids }),

      // ---- Body / progress ----
      addBodyEntry: (entry) =>
        set((s) => ({
          bodyLog: [...s.bodyLog, { id: uid(), date: Date.now(), ...entry }].sort(
            (a, b) => a.date - b.date
          ),
        })),
      setMeasurements: (m) =>
        set((s) => ({ measurements: { ...s.measurements, ...m } })),
      addPhoto: (photo) =>
        set((s) => ({ photos: [{ id: uid(), date: Date.now(), ...photo }, ...s.photos] })),
      removePhoto: (id) =>
        set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),
      addGoal: (goal) => set((s) => ({ goals: [...s.goals, { id: uid(), ...goal }] })),
      removeGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      // ---- Nutrition ----
      addFood: (meal, food, dateKey = todayKey()) =>
        set((s) => {
          const day = s.foodLog[dateKey] || {
            breakfast: [], lunch: [], dinner: [], snacks: [],
          }
          return {
            foodLog: {
              ...s.foodLog,
              [dateKey]: { ...day, [meal]: [...(day[meal] || []), { id: uid(), ...food }] },
            },
          }
        }),
      removeFood: (meal, foodId, dateKey = todayKey()) =>
        set((s) => {
          const day = s.foodLog[dateKey]
          if (!day) return {}
          return {
            foodLog: {
              ...s.foodLog,
              [dateKey]: { ...day, [meal]: (day[meal] || []).filter((f) => f.id !== foodId) },
            },
          }
        }),

      // ---- Peptides ----
      addPeptide: (p) =>
        set((s) => ({ peptides: [...s.peptides, { id: uid(), active: true, ...p }] })),
      updatePeptide: (id, patch) =>
        set((s) => ({
          peptides: s.peptides.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      removePeptide: (id) =>
        set((s) => ({ peptides: s.peptides.filter((p) => p.id !== id) })),

      // ---- Consistency ----
      markConsistency: (patch, dateKey = todayKey()) =>
        set((s) => ({
          consistency: {
            ...s.consistency,
            [dateKey]: { ...(s.consistency[dateKey] || {}), ...patch },
          },
        })),

      resetAll: () => set({ ...SEED }),
    }),
    {
      name: 'dialed-dawg-v1',
      version: 1,
    }
  )
)
