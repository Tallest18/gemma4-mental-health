'use client'

import { TriageLevel } from '@/lib/types'

interface TriageBadgeProps {
  level: TriageLevel
  className?: string
}

const config: Record<TriageLevel, { label: string; color: string; bg: string; border: string; dot: string }> = {
  low: {
    label: 'Low Concern',
    color: '#5a825a',
    bg: 'rgba(90, 130, 90, 0.1)',
    border: 'rgba(90, 130, 90, 0.3)',
    dot: '#5a825a',
  },
  moderate: {
    label: 'Moderate Concern',
    color: '#44719d',
    bg: 'rgba(68, 113, 157, 0.1)',
    border: 'rgba(68, 113, 157, 0.3)',
    dot: '#44719d',
  },
  high: {
    label: 'High Concern',
    color: '#c45830',
    bg: 'rgba(196, 88, 48, 0.1)',
    border: 'rgba(196, 88, 48, 0.3)',
    dot: '#c45830',
  },
  crisis: {
    label: 'Crisis — Get Help Now',
    color: '#a33020',
    bg: 'rgba(163, 48, 32, 0.12)',
    border: 'rgba(163, 48, 32, 0.4)',
    dot: '#a33020',
  },
}

export default function TriageBadge({ level, className = '' }: TriageBadgeProps) {
  const c = config[level]
  const isUrgent = level === 'crisis'

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${isUrgent ? 'animate-urgent' : ''} ${className}`}
      style={{
        color: c.color,
        background: c.bg,
        border: `1px solid ${c.border}`,
      }}
    >
      <span
        className={`w-2 h-2 rounded-full ${isUrgent ? 'animate-breathe' : ''}`}
        style={{ background: c.dot }}
      />
      {c.label}
    </span>
  )
}
