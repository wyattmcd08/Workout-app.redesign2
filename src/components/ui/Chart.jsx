import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { fmtDate } from '../../lib/utils'

// Premium area/line chart used across overload + progress pages.
export default function Chart({ data, color = '#7c5cff', height = 160, dataKey = 'value', domain = ['auto', 'auto'] }) {
  const id = 'g-' + color.replace('#', '')
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.45} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={(d) => fmtDate(d)}
          tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          minTickGap={24}
        />
        <YAxis
          domain={domain}
          tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          width={42}
        />
        <Tooltip
          contentStyle={{ background: '#15151f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, fontSize: 12 }}
          labelFormatter={(d) => fmtDate(d)}
          labelStyle={{ color: 'rgba(255,255,255,0.5)' }}
        />
        <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} fill={`url(#${id})`} dot={{ r: 2.5, fill: color }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
