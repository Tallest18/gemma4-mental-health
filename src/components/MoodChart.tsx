'use client'
import { TriageLevel } from '@/lib/types'

interface DataPoint {
  date: string
  score: number
  level: TriageLevel
  id: string
}

interface Props { data: DataPoint[] }

const LEVEL_COLOR: Record<TriageLevel, string> = {
  low: '#3d7a5a', moderate: '#3a6fa8', high: '#c47c2b', crisis: '#b84040',
}
const LEVEL_LABEL: Record<TriageLevel, string> = {
  low: 'Low', moderate: 'Moderate', high: 'High', crisis: 'Crisis',
}

export default function MoodChart({ data }: Props) {
  if (data.length === 0) return null
  const W = 560, H = 200
  const PAD = { top: 16, right: 20, bottom: 40, left: 72 }
  const chartW = W - PAD.left - PAD.right
  const chartH = H - PAD.top - PAD.bottom
  const xScale = (i: number) => PAD.left + (i / Math.max(data.length - 1, 1)) * chartW
  const yScale = (score: number) => PAD.top + chartH - ((score - 1) / 3) * chartH
  const points = data.map((d, i) => `${xScale(i)},${yScale(d.score)}`).join(' ')
  const areaPath = data.length > 1
    ? `M${xScale(0)},${yScale(data[0].score)} ` +
      data.slice(1).map((d, i) => `L${xScale(i+1)},${yScale(d.score)}`).join(' ') +
      ` L${xScale(data.length-1)},${PAD.top+chartH} L${xScale(0)},${PAD.top+chartH} Z`
    : ''
  const yLabels = [
    { score: 4, label: 'Low concern' },
    { score: 3, label: 'Moderate' },
    { score: 2, label: 'High' },
    { score: 1, label: 'Crisis' },
  ]
  const step = data.length <= 7 ? 1 : data.length <= 10 ? 2 : 3

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', minWidth: 280, display: 'block' }}>
        {yLabels.map(({ score }) => (
          <line key={score} x1={PAD.left} y1={yScale(score)} x2={PAD.left+chartW} y2={yScale(score)}
            stroke="var(--border)" strokeWidth="1" strokeDasharray="4 4" />
        ))}
        {yLabels.map(({ score, label }) => (
          <text key={score} x={PAD.left-8} y={yScale(score)+4} textAnchor="end" fontSize="10" fill="var(--ink-4)" fontFamily="var(--font-mono)">{label}</text>
        ))}
        {areaPath && <path d={areaPath} fill="rgba(61,122,90,0.07)" />}
        {data.length > 1 && (
          <polyline points={points} fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {data.map((d, i) => (
          <g key={d.id}>
            <circle cx={xScale(i)} cy={yScale(d.score)} r={7} fill={`${LEVEL_COLOR[d.level]}20`} stroke={LEVEL_COLOR[d.level]} strokeWidth="1.5" />
            <circle cx={xScale(i)} cy={yScale(d.score)} r={4} fill={LEVEL_COLOR[d.level]} />
            <title>{d.date}: {LEVEL_LABEL[d.level]}</title>
          </g>
        ))}
        {data.map((d, i) => i % step === 0 && (
          <text key={d.id} x={xScale(i)} y={H-6} textAnchor="middle" fontSize="9" fill="var(--ink-4)" fontFamily="var(--font-mono)">{d.date}</text>
        ))}
      </svg>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, paddingLeft: PAD.left }}>
        {(Object.entries(LEVEL_COLOR) as [TriageLevel, string][]).map(([level, color]) => (
          <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
            <span style={{ fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)' }}>{LEVEL_LABEL[level]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
