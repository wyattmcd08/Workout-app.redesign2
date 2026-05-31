import { todayKey } from '../../lib/utils'

// GitHub-style consistency heatmap (last ~12 weeks).
export default function Heatmap({ consistency, field = 'workedOut', color = '#7c5cff', weeks = 12 }) {
  const days = weeks * 7
  const cells = []
  const d = new Date()
  d.setDate(d.getDate() - (days - 1))
  for (let i = 0; i < days; i++) {
    const key = todayKey(d)
    cells.push({ key, on: !!consistency[key]?.[field] })
    d.setDate(d.getDate() + 1)
  }
  // group into columns of 7 (weeks)
  const cols = []
  for (let i = 0; i < cells.length; i += 7) cols.push(cells.slice(i, i + 7))

  return (
    <div className="no-scrollbar flex gap-1 overflow-x-auto pb-1">
      {cols.map((col, i) => (
        <div key={i} className="flex flex-col gap-1">
          {col.map((c) => (
            <div
              key={c.key}
              className="h-3.5 w-3.5 rounded-[4px]"
              style={{ background: c.on ? color : 'rgba(255,255,255,0.06)' }}
              title={c.key}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
