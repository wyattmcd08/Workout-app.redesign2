export const cn = (...parts) => parts.filter(Boolean).join(' ')

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export const todayKey = (d = new Date()) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(
    x.getDate()
  ).padStart(2, '0')}`
}

export const fromKey = (key) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export const fmtTime = (d) =>
  new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

export const sum = (arr, fn = (x) => x) => arr.reduce((a, b) => a + fn(b), 0)

export const round = (n, p = 0) => {
  const f = 10 ** p
  return Math.round(n * f) / f
}

// "2 days ago", "today", etc.
export function relativeDay(ts) {
  const days = Math.floor((Date.now() - ts) / 8.64e7)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  const w = Math.floor(days / 7)
  return w === 1 ? '1 week ago' : `${w} weeks ago`
}

export function hoursToText(h) {
  if (h <= 0) return 'Ready now'
  if (h < 24) return `~${h}h`
  const d = Math.round((h / 24) * 10) / 10
  return `~${d}d`
}
