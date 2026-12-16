/** Hand-drawn SVG charts — no chart library, so the bundle stays tiny. */

interface LineChartProps {
  data: number[]
  labels?: string[]
  color?: string
  unit?: string
  height?: number
}

export function LineChart({ data, labels, color = '#f59e0b', unit = 'kg', height = 180 }: LineChartProps) {
  const w = 560
  const h = height
  const pad = { t: 18, r: 16, b: 26, l: 44 }
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const lo = min - span * 0.25
  const hi = max + span * 0.25
  const x = (i: number) => pad.l + (i / (data.length - 1)) * (w - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (h - pad.t - pad.b)
  const points = data.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  const area = `${pad.l},${h - pad.b} ${points} ${x(data.length - 1)},${h - pad.b}`
  const gridVals = [lo, (lo + hi) / 2, hi]

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="chart" role="img" aria-label={`Line chart from ${data[0]} to ${data[data.length - 1]} ${unit}`}>
      <defs>
        <linearGradient id={`fill-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {gridVals.map((v, i) => (
        <g key={i}>
          <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} className="chart-grid" />
          <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" className="chart-label">{Math.round(v)}</text>
        </g>
      ))}
      <polygon points={area} fill={`url(#fill-${color})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r={i === data.length - 1 ? 5 : 3.5} fill="#0b0e17" stroke={color} strokeWidth="2">
            <title>{`${labels?.[i] ?? `Log ${i + 1}`}: ${v} ${unit}`}</title>
          </circle>
          {(i === 0 || i === data.length - 1) && (
            <text x={x(i)} y={y(v) - 10} textAnchor="middle" className="chart-value">{v} {unit}</text>
          )}
          {labels && <text x={x(i)} y={h - 6} textAnchor="middle" className="chart-label">{labels[i]}</text>}
        </g>
      ))}
    </svg>
  )
}

interface BarChartProps {
  data: number[]
  labels: string[]
  color?: string
  unit?: string
  height?: number
}

export function BarChart({ data, labels, color = '#38bdf8', unit = '', height = 180 }: BarChartProps) {
  const w = 560
  const h = height
  const pad = { t: 22, r: 10, b: 26, l: 36 }
  const max = Math.max(...data) * 1.15 || 1
  const slot = (w - pad.l - pad.r) / data.length
  const barW = Math.min(44, slot * 0.58)
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b)

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="chart" role="img" aria-label="Bar chart">
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pad.l} x2={w - pad.r} y1={y(max * f)} y2={y(max * f)} className="chart-grid" />
          <text x={pad.l - 8} y={y(max * f) + 4} textAnchor="end" className="chart-label">{Math.round(max * f)}</text>
        </g>
      ))}
      {data.map((v, i) => {
        const cx = pad.l + slot * i + slot / 2
        const isLast = i === data.length - 1
        return (
          <g key={i}>
            <rect x={cx - barW / 2} y={y(v)} width={barW} height={h - pad.b - y(v)} rx="5"
              fill={isLast ? '#f59e0b' : color} opacity={isLast ? 1 : 0.75}>
              <title>{`${labels[i]}: ${v}${unit}`}</title>
            </rect>
            <text x={cx} y={y(v) - 6} textAnchor="middle" className="chart-value">{v}</text>
            <text x={cx} y={h - 6} textAnchor="middle" className="chart-label">{labels[i]}</text>
          </g>
        )
      })}
    </svg>
  )
}

export interface DonutSlice { label: string; value: number; color: string }

export function DonutChart({ slices, centerLabel, centerValue, size = 168 }: {
  slices: DonutSlice[]; centerLabel: string; centerValue: string; size?: number
}) {
  const total = slices.reduce((a, s) => a + s.value, 0) || 1
  const r = 62
  const c = 2 * Math.PI * r
  let offset = 0
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 160 160" width={size} height={size} role="img" aria-label={`${centerLabel}: ${centerValue}`}>
        <circle cx="80" cy="80" r={r} fill="none" stroke="#232947" strokeWidth="17" />
        {slices.map((s) => {
          const frac = s.value / total
          const dash = `${Math.max(0, frac * c - 2)} ${c}`
          const el = (
            <circle key={s.label} cx="80" cy="80" r={r} fill="none" stroke={s.color} strokeWidth="17"
              strokeDasharray={dash} strokeDashoffset={-offset * c} transform="rotate(-90 80 80)" strokeLinecap="butt">
              <title>{`${s.label}: ${s.value} (${Math.round(frac * 100)}%)`}</title>
            </circle>
          )
          offset += frac
          return el
        })}
        <text x="80" y="76" textAnchor="middle" className="donut-value">{centerValue}</text>
        <text x="80" y="94" textAnchor="middle" className="donut-label">{centerLabel}</text>
      </svg>
      <ul className="legend">
        {slices.map((s) => (
          <li key={s.label}>
            <span className="legend-dot" style={{ background: s.color }} />
            {s.label}
            <strong>{s.value} · {Math.round((s.value / total) * 100)}%</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Sparkline({ data, color = '#f59e0b', width = 96, height = 30 }: {
  data: number[]; color?: string; width?: number; height?: number
}) {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const pts = data.map((v, i) =>
    `${(i / (data.length - 1)) * (width - 4) + 2},${height - 3 - ((v - min) / span) * (height - 8)}`).join(' ')
  return (
    <svg width={width} height={height} className="sparkline" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export function ProgressRing({ pct, size = 64, color = '#34d399', label }: {
  pct: number; size?: number; color?: string; label: string
}) {
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={`${label}: ${pct}%`}>
        <circle cx="32" cy="32" r={r} fill="none" stroke="#232947" strokeWidth="6" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${(Math.min(100, pct) / 100) * c} ${c}`} transform="rotate(-90 32 32)" />
        <text x="32" y="37" textAnchor="middle" className="ring-value">{pct}%</text>
      </svg>
    </div>
  )
}
