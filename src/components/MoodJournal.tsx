'use client'
import { useEffect, useState } from 'react'
import { JournalEntry, MoodInsight } from '@/lib/types'
import { getJournal, getMoodInsights, getChartData, clearJournal } from '@/lib/journal'
import MoodChart from './MoodChart'
import TriageBadge from './TriageBadge'
import { BookOpen, Trash2, TrendingUp, Lightbulb, Calendar, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react'

interface Props {
  onClose: () => void
}

export default function MoodJournal({ onClose }: Props) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [insights, setInsights] = useState<MoodInsight[]>([])
  const [chartData, setChartData] = useState<{ date: string; score: number; level: any }[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    const j = getJournal()
    setEntries(j)
    setInsights(getMoodInsights(j))
    setChartData(getChartData(j))
  }, [])

  const handleClear = () => {
    clearJournal()
    setEntries([])
    setInsights([])
    setChartData([])
    setConfirmClear(false)
  }

  const totalEntries = entries.length
  const avgScore = entries.length
    ? (entries.reduce((a, e) => a + e.moodScore, 0) / entries.length).toFixed(1)
    : '—'
  const streak = entries.length ? getStreak(entries) : 0

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{
        padding: '16px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)', background: 'var(--bg-card)',
        position: 'sticky', top: 0, zIndex: 40,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BookOpen size={18} style={{ color: 'var(--green)' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--ink)' }}>
            My Mood Journal
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {entries.length > 0 && (
            <button
              onClick={() => setConfirmClear(true)}
              className="btn btn-ghost"
              style={{ padding: '7px 14px', fontSize: 12, color: 'var(--rose)', borderColor: 'rgba(184,64,64,0.3)' }}
            >
              <Trash2 size={13} /> Clear data
            </button>
          )}
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: '7px 16px', fontSize: 13 }}>
            ← Back
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '28px 20px 64px' }}>

        {entries.length === 0 ? (
          /* Empty state */
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{
              width: 72, height: 72, borderRadius: 20, margin: '0 auto 20px',
              background: 'var(--green-mid)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <BookOpen size={30} style={{ color: 'var(--green)' }} />
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--ink)', marginBottom: 10 }}>
              Your journal is empty
            </h2>
            <p style={{ color: 'var(--ink-3)', fontSize: 15, maxWidth: 380, margin: '0 auto 24px' }}>
              Complete your first check-in and MindBridge will start tracking your emotional patterns here.
            </p>
            <button onClick={onClose} className="btn btn-primary" style={{ padding: '12px 28px' }}>
              Start my first check-in
            </button>
          </div>
        ) : (
          <>
            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
              {[
                { label: 'Check-ins', value: totalEntries, icon: Calendar, color: 'var(--green)' },
                { label: 'Day streak', value: streak, icon: TrendingUp, color: 'var(--amber)' },
                { label: 'Avg mood', value: avgScore, icon: Lightbulb, color: 'var(--blue)' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card" style={{ padding: '16px 12px', textAlign: 'center' }}>
                  <Icon size={18} style={{ color, margin: '0 auto 6px' }} />
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--ink)', lineHeight: 1 }}>
                    {value}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>

            {/* Trend chart */}
            <div className="card" style={{ padding: 20, marginBottom: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={16} style={{ color: 'var(--green)' }} />
                Mood over time
              </h3>
              <MoodChart data={chartData} />
            </div>

            {/* AI Insights */}
            {insights.length > 0 && (
              <div className="card" style={{ padding: 20, marginBottom: 20 }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Lightbulb size={16} style={{ color: 'var(--amber)' }} />
                  Insights from your patterns
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {insights.map((insight, i) => (
                    <div key={i} style={{
                      padding: '12px 14px',
                      borderRadius: 10,
                      fontSize: 14,
                      lineHeight: 1.55,
                      background: insight.type === 'positive' ? 'var(--green-light)'
                        : insight.type === 'warning' ? 'var(--rose-light)'
                        : 'var(--bg-warm)',
                      color: insight.type === 'positive' ? 'var(--green)'
                        : insight.type === 'warning' ? 'var(--rose)'
                        : 'var(--ink-2)',
                      border: `1px solid ${insight.type === 'positive' ? 'rgba(61,122,90,0.2)'
                        : insight.type === 'warning' ? 'rgba(184,64,64,0.2)'
                        : 'var(--border)'}`,
                    }}>
                      {insight.message}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Journal history */}
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calendar size={16} style={{ color: 'var(--blue)' }} />
                Check-in history
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {entries.map(entry => (
                  <div key={entry.id} className="card" style={{ overflow: 'hidden' }}>
                    {/* Entry header */}
                    <button
                      onClick={() => setExpanded(expanded === entry.id ? null : entry.id)}
                      style={{
                        width: '100%', padding: '14px 16px', background: 'none', border: 'none',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                        <div style={{ flexShrink: 0 }}>
                          <TriageBadge level={entry.triageLevel} />
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                          {new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          {' · '}
                          {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {expanded === entry.id
                        ? <ChevronUp size={16} style={{ color: 'var(--ink-4)', flexShrink: 0 }} />
                        : <ChevronDown size={16} style={{ color: 'var(--ink-4)', flexShrink: 0 }} />}
                    </button>

                    {/* Expanded content */}
                    {expanded === entry.id && (
                      <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
                        {/* Affirmation */}
                        <div style={{
                          margin: '14px 0', padding: '10px 14px', borderRadius: 8,
                          background: 'var(--green-light)', border: '1px solid rgba(61,122,90,0.15)',
                          fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '0.95rem', color: 'var(--ink)',
                        }}>
                          "{entry.affirmation}"
                        </div>

                        {/* What you shared */}
                        <p style={{ fontSize: 13, color: 'var(--ink-4)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          What you shared
                        </p>
                        <p style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.65, marginBottom: 12 }}>
                          {entry.userInput.length > 200 ? entry.userInput.slice(0, 200) + '…' : entry.userInput}
                        </p>

                        {/* Summary */}
                        <p style={{ fontSize: 13, color: 'var(--ink-4)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          MindBridge heard
                        </p>
                        <p style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.65, marginBottom: 12 }}>
                          {entry.summary}
                        </p>

                        {/* Symptoms */}
                        {entry.symptoms.length > 0 && (
                          <>
                            <p style={{ fontSize: 13, color: 'var(--ink-4)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                              Patterns
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                              {entry.symptoms.map((s, i) => (
                                <span key={i} style={{
                                  fontSize: 12, padding: '4px 10px', borderRadius: 999,
                                  background: 'var(--bg-warm)', color: 'var(--ink-3)', border: '1px solid var(--border)',
                                }}>{s}</span>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Confirm clear modal */}
      {confirmClear && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(30,27,24,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, padding: 20,
        }}>
          <div className="card-elevated" style={{ maxWidth: 400, width: '100%', padding: 28, textAlign: 'center' }}>
            <AlertTriangle size={32} style={{ color: 'var(--rose)', margin: '0 auto 14px' }} />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--ink)', marginBottom: 10 }}>
              Clear all journal data?
            </h3>
            <p style={{ fontSize: 14, color: 'var(--ink-3)', marginBottom: 22, lineHeight: 1.6 }}>
              This will permanently delete all {entries.length} check-in{entries.length !== 1 ? 's' : ''} from your device. This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setConfirmClear(false)} className="btn btn-ghost" style={{ flex: 1 }}>
                Cancel
              </button>
              <button onClick={handleClear} className="btn" style={{
                flex: 1, background: 'var(--rose)', color: '#fff',
                boxShadow: '0 2px 12px rgba(184,64,64,0.25)',
              }}>
                Yes, clear all
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Helper — duplicated here to avoid server import
function getStreak(entries: JournalEntry[]): number {
  if (!entries.length) return 0
  const today = new Date().toISOString().split('T')[0]
  const dates = [...new Set(entries.map(e => e.date))].sort().reverse()
  let streak = 0
  let cursor = today
  for (const d of dates) {
    if (d === cursor) {
      streak++
      const prev = new Date(cursor)
      prev.setDate(prev.getDate() - 1)
      cursor = prev.toISOString().split('T')[0]
    } else break
  }
  return streak
}
