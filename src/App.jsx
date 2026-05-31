import { Suspense, lazy } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import BottomNav from './components/layout/BottomNav'
import Home from './pages/Home'
import Workout from './pages/Workout'
import Recovery from './pages/Recovery'
import Nutrition from './pages/Nutrition'
import More from './pages/More'

// Chart-heavy / secondary pages are split out so the first paint stays light.
const Progress = lazy(() => import('./pages/Progress'))
const Overload = lazy(() => import('./pages/Overload'))
const Peptides = lazy(() => import('./pages/Peptides'))
const Settings = lazy(() => import('./pages/Settings'))

function Loading() {
  return (
    <div className="flex h-[60dvh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-brand-400" />
    </div>
  )
}

export default function App() {
  const location = useLocation()

  return (
    <div className="app-frame">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-32 -right-24 h-72 w-72 rounded-full bg-brand-600/20 blur-[100px]" />
        <div className="absolute top-1/3 -left-24 h-72 w-72 rounded-full bg-accent-cyan/10 blur-[110px]" />
      </div>

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          <Suspense fallback={<Loading />}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/workout" element={<Workout />} />
              <Route path="/recovery" element={<Recovery />} />
              <Route path="/nutrition" element={<Nutrition />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/more" element={<More />} />
              <Route path="/overload" element={<Overload />} />
              <Route path="/peptides" element={<Peptides />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </AnimatePresence>
      </div>

      <BottomNav />
    </div>
  )
}
