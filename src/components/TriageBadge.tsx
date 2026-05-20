'use client'
import { TriageLevel } from '@/lib/types'

const cfg: Record<TriageLevel, { label: string; color: string; bg: string; dot: string; border: string }> = {
  low:      { label: 'Low — You\'re doing okay',      color: '#3d7a5a', bg: 'var(--green-light)',  dot: '#3d7a5a', border: 'rgba(61,122,90,0.3)' },
  moderate: { label: 'Moderate — Let\'s talk',        color: '#3a6fa8', bg: 'var(--blue-light)',   dot: '#3a6fa8', border: 'rgba(58,111,168,0.3)' },
  high:     { label: 'High — Support is important',   color: '#c47c2b', bg: 'var(--amber-light)',  dot: '#c47c2b', border: 'rgba(196,124,43,0.3)' },
  crisis:   { label: 'Crisis — Get help now',          color: '#b84040', bg: 'var(--rose-light)',   dot: '#b84040', border: 'rgba(184,64,64,0.4)' },
}

export default function TriageBadge({ level }: { level: TriageLevel }) {
  const c = cfg[level]
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${level === 'crisis' ? 'anim-crisis' : ''}`}
      style={{ color: c.color, background: c.bg, border: `1.5px solid ${c.border}` }}
    >
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${level === 'crisis' ? 'anim-breathe' : ''}`}
        style={{ background: c.dot }} />
      {c.label}
    </span>
  )
}
