'use client'
import { JournalEntry, MoodInsight } from '@/lib/types'
import MoodChart from './MoodChart'
import TriageBadge from './TriageBadge'
import { TrendingUp, AlertTriangle, Info, Trash2, BookOpen, Calendar, Sparkles } from 'lucide-react'

interface Props {
  entries: JournalEntry[]
  insights: MoodInsight[]
  chartData: ReturnType<() => { date: string; score: number; level: any; id: string }[]>
  topSymptom: string | null
  onClear: () => void
  onBack: () => void
}

const insightIcon = {
  positive: <TrendingUp size={14} style={{ color: 'var(--green)', flexShrink: 0 }} />,
  warning:  <AlertTriangle size={14} style={{ color: 'var(--amber)', flexShrink: 0 }} />,
  neutral:  <Info size={14} style={{ color: 'var(--blue)', flexShrink: 0 }} />,
}
const insightBg = {
  positive: { bg: 'var(--green-light)', border: 'rgba(61,122,90,0.2)', color: 'var(--ink-2)' },
  warning:  { bg: 'var(--amber-light)', border: 'rgba(196,124,43,0.25)', color: 'var(--ink-2)' },
  neutral:  { bg: 'var(--blue-light)',  border: 'rgba(58,111,168,0.2)',  color: 'var(--ink-2)' },
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card" style={{ padding: '16px 20px', textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--ink)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

export default function JournalView({ entries, insights, chartData, topSymptom, onClear, onBack }: Props) {
  const totalEntries = entries.length
  const avgScore = totalEntries > 0
    ? (entries.slice(0, 14).reduce((s, e) => s + e.moodScore, 0) / Math.min(totalEntries, 14)).toFixed(1)
    : '—'
  const streakDays = (() => {
    if (totalEntries === 0) return 0
    let streak = 1
    const dates = entries.map(e => e.date)
    for (let i = 0; i < dates.length - 1; i++) {
      const a = new Date(dates[i]), b = new Date(dates[i+1])
      const diff = (a.getTime() - b.getTime()) / 86400000
      if (diff <= 1.5) streak++
      else break
    }
    return streak
  })()

  const scoreToLabel = (s: string) => {
    const n = parseFloat(s)
    if (n >= 3.5) return 'Generally well'
    if (n >= 2.5) return 'Some struggles'
    if (n >= 1.5) return 'Difficult period'
    return 'Very difficult'
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{
        padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)', background: 'var(--bg-card)',
        position: 'sticky', top: 0, zIndex: 40,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BookOpen size={18} style={{ color: 'var(--green)' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--ink)' }}>
            My Mood Journal
          </span>
        </div>
        <button onClick={onBack} className="btn btn-ghost" style={{ padding: '7px 16px', fontSize: 13 }}>
          ← Back
        </button>
      </div>

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '28px 20px 64px' }}>

        {totalEntries === 0 ? (
          /* Empty state */
          <div style={{ textAlign: 'center', padding: '80px 24px' }} className="anim-fade-up">
            <div style={{
              width: 64, height: 64, borderRadius: 20, margin: '0 auto 20px',
              background: 'var(--green-light)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <BookOpen size={28} style={{ color: 'var(--green)' }} />
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--ink)', marginBottom: 10 }}>
              Your journal is empty
            </h2>
            <p style={{ color: 'var(--ink-3)', maxWidth: 360, margin: '0 auto 24px', lineHeight: 1.7 }}>
              Complete your first check-in and your mood history will appear here — with charts, insights, and patterns over time.
            </p>
            <button onClick={onBack} className="btn btn-primary" style={{ padding: '12px 28px' }}>
              Start your first check-in
            </button>
          </div>
        ) : (
          <>
            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 28 }} className="anim-fade-up">
              <StatCard label="Check-ins" value={totalEntries} sub="total" />
              <StatCard label="Avg. Mood" value={avgScore} sub={scoreToLabel(String(avgScore))} />
              <StatCard label="Day Streak" value={streakDays} sub={streakDays === 1 ? 'day' : 'days'} />
            </div>

            {/* Chart */}
            {chartData.length >= 2 && (
              <div className="card anim-fade-up" style={{ padding: 20, marginBottom: 24, animationDelay: '0.05s' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)', marginBottom: 16 }}>
                  Mood over time
                  <span style={{ fontSize: 12, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)', marginLeft: 10 }}>
                    last {Math.min(chartData.length, 14)} check-ins
                  </span>
                </h3>
                <MoodChart data={chartData} />
              </div>
            )}

            {/* Insights */}
            {insights.length > 0 && (
              <div className="anim-fade-up" style={{ marginBottom: 24, animationDelay: '0.1s' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)', marginBottom: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sparkles size={16} style={{ color: 'var(--green)' }} />
                    Insights for you
                  </span>
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {insights.map((insight, i) => {
                    const style = insightBg[insight.type]
                    return (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'flex-start', gap: 10,
                        padding: '12px 14px', borderRadius: 10,
                        background: style.bg, border: `1px solid ${style.border}`,
                      }}>
                        {insightIcon[insight.type]}
                        <p style={{ fontSize: 14, color: style.color, lineHeight: 1.55 }}>{insight.message}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Top symptom */}
            {topSymptom && (
              <div className="card anim-fade-up" style={{ padding: '14px 18px', marginBottom: 24, animationDelay: '0.15s' }}>
                <p style={{ fontSize: 13, color: 'var(--ink-4)', marginBottom: 4 }}>Most recurring pattern</p>
                <p style={{ fontSize: 15, color: 'var(--ink)', fontWeight: 600 }}>"{topSymptom}"</p>
                <p style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 2 }}>
                  This has appeared across multiple check-ins. Consider discussing it with a professional.
                </p>
              </div>
            )}

            {/* History list */}
            <div className="anim-fade-up" style={{ animationDelay: '0.2s' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)', marginBottom: 14 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={16} style={{ color: 'var(--green)' }} />
                  Check-in history
                </span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {entries.map((entry) => (
                  <div key={entry.id} className="card" style={{ padding: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                      <TriageBadge level={entry.triageLevel} />
                      <span style={{ fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                        {new Date(entry.timestamp).toLocaleString('en', {
                          month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.6, marginBottom: 8 }}>
                      {entry.summary}
                    </p>
                    {entry.symptoms.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {entry.symptoms.slice(0, 4).map((s, i) => (
                          <span key={i} style={{
                            fontSize: 11, padding: '3px 10px', borderRadius: 999,
                            background: 'var(--bg-warm)', color: 'var(--ink-3)',
                            border: '1px solid var(--border)',
                          }}>{s}</span>
                        ))}
                      </div>
                    )}
                    {entry.affirmation && (
                      <p style={{ fontSize: 12, color: 'var(--green)', marginTop: 8, fontStyle: 'italic' }}>
                        "{entry.affirmation}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Clear journal */}
            <div style={{ marginTop: 32, textAlign: 'center' }}>
              <button
                onClick={() => { if (confirm('Clear your entire journal? This cannot be undone.')) onClear() }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 13, color: 'var(--ink-4)',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                }}
              >
                <Trash2 size={13} /> Clear journal
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
