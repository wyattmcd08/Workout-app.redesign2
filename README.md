# 🐾 Dialed Dawg

A premium, mobile-first fitness PWA built for iPhone — training, recovery,
nutrition, progressive overload, physique tracking and peptide management in one
fluid, native-feeling app. Inspired by Fitbod, Apple Fitness, MyFitnessPal,
Levels and Whoop.

> Dark-mode only · designed for iPhone · installable to the home screen ·
> fully offline (localStorage).

## ✨ Features

| Section | Highlights |
| --- | --- |
| **Home** | Calories remaining, today's session, macro rings, streak, recovery readiness, weight trend, quick-start |
| **Workout** | Custom splits & weekly planner, live session logger with sets/reps/weight, **drag-to-reorder**, rest timer, notes, history |
| **Recovery** | Front/back **muscle map** with dynamic fatigue coloring, per-muscle recovery time & readiness scoring |
| **Progressive Overload** | Featured PR cards (Bench/Deadlift/Squat), est. 1RM & volume charts, grouped by muscle, per-exercise history |
| **Nutrition** | Macro rings, meal logging (B/L/D/Snacks), weekly averages, streaks, consistency score, **calorie calculator** |
| **Progress** | Body weight & body-fat charts, measurements, goals, progress photos (pose/pump/notes), consistency heatmaps & calendar |
| **Peptides** | Reconstitution & dose calculator, injection schedule, reminders, protocol tracking |

## 🧪 The fatigue engine

Each logged set adds an acute fatigue impulse to the muscles an exercise loads
(primary fully, secondary partially). Fatigue decays exponentially toward zero
with a per-muscle recovery half-life (larger muscles recover slower). The
visible fatigue % is the remaining fatigue right now; readiness = 100 − fatigue.
See [`src/lib/fatigue.js`](src/lib/fatigue.js).

## 🛠 Tech stack

- **React + Vite**
- **Tailwind CSS** (custom dark design system)
- **Framer Motion** (page transitions, reorder, rings, sheets)
- **Recharts** (progression charts)
- **Zustand** + `persist` → localStorage (offline-first)
- **vite-plugin-pwa** (installable, service worker, manifest)
- **HashRouter** (bulletproof deep-linking on GitHub Pages)

## 📱 iPhone / PWA correctness

- `viewport-fit=cover` + `env(safe-area-inset-*)` for notch / Dynamic Island / home bar
- `maximum-scale=1, user-scalable=no` and 16px inputs to stop Safari auto-zoom
- `overflow-x: hidden` + max-width device frame → no horizontal scroll or cut-off corners
- 48px+ touch targets, floating bottom nav clear of the home indicator

## 🚀 Run locally

```bash
npm install
npm run dev
```

## 📦 Deploy to GitHub Pages

The Vite `base` is set to `/Workout-app.redesign2/` (the repo name) and a GitHub
Actions workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml))
builds and publishes `dist` on push.

1. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**
2. Push to the branch — the site publishes to
   `https://wyattmcd08.github.io/Workout-app.redesign2/`

Icons are generated with `node scripts/gen-icons.mjs` (pure Node, no native deps).

## 📁 Structure

```
src/
├── components/   layout, ui primitives, feature components
├── data/         exercise library, mock seed data
├── lib/          fatigue, calories, utils
├── pages/        Home, Workout, Recovery, Nutrition, Progress, Overload, Peptides, More, Settings
└── store/        zustand store + selectors
```

---
_Tracking only — the peptide tools are not medical advice._
