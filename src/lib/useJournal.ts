'use client'
import { useState, useEffect, useCallback } from 'react'
import { JournalEntry, AssessmentResult, MoodInsight, TriageLevel } from './types'

const STORAGE_KEY = 'mindbridge_journal'

const SCORE: Record<TriageLevel, number> = {
  low: 4, moderate: 3, high: 2, crisis: 1
}

export function useJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loaded, setLoaded] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setEntries(JSON.parse(raw))
    } catch { /* ignore parse errors */ }
    setLoaded(true)
  }, [])

  // Save to localStorage whenever entries change
  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    } catch { /* storage full or unavailable */ }
  }, [entries, loaded])

  const addEntry = useCallback((assessment: AssessmentResult, userInput: string) => {
    const now = new Date()
    const entry: JournalEntry = {
      id: Date.now().toString(),
      date: now.toISOString().split('T')[0],
      timestamp: now.getTime(),
      triageLevel: assessment.triageLevel,
      moodScore: SCORE[assessment.triageLevel],
      summary: assessment.summary,
      affirmation: assessment.affirmation,
      symptoms: assessment.symptoms ?? [],
      userInput,
    }
    setEntries(prev => [entry, ...prev].slice(0, 90)) // keep last 90 entries
    return entry
  }, [])

  const clearJournal = useCallback(() => {
    setEntries([])
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  // ── Insights engine ──────────────────────────────────────────────
  const getInsights = useCallback((): MoodInsight[] => {
    if (entries.length < 2) return []
    const insights: MoodInsight[] = []
    const recent = entries.slice(0, 7)   // last 7 entries
    const avg = recent.reduce((s, e) => s + e.moodScore, 0) / recent.length

    // Trend: compare first half vs second half of recent
    if (recent.length >= 4) {
      const half = Math.floor(recent.length / 2)
      const newer = recent.slice(0, half).reduce((s, e) => s + e.moodScore, 0) / half
      const older = recent.slice(half).reduce((s, e) => s + e.moodScore, 0) / half
      if (newer - older >= 0.5)
        insights.push({ message: "Your mood has been improving recently. Keep going 💚", type: 'positive' })
      else if (older - newer >= 0.5)
        insights.push({ message: "Your mood has been declining. This is a good time to reach out for extra support.", type: 'warning' })
    }

    // Streak of crisis/high
    const severeStreak = entries.slice(0, 3).filter(e => e.triageLevel === 'crisis' || e.triageLevel === 'high').length
    if (severeStreak >= 3)
      insights.push({ message: "You've had several difficult check-ins in a row. Please consider speaking to a professional.", type: 'warning' })

    // Overall average
    if (avg >= 3.5)
      insights.push({ message: "Overall you seem to be doing fairly well. Your consistency in checking in matters.", type: 'positive' })
    else if (avg <= 2)
      insights.push({ message: "Things have been tough lately. You're brave for showing up and checking in.", type: 'warning' })

    // Day-of-week pattern
    if (entries.length >= 7) {
      const byDay: Record<number, number[]> = {}
      entries.slice(0, 28).forEach(e => {
        const day = new Date(e.timestamp).getDay()
        if (!byDay[day]) byDay[day] = []
        byDay[day].push(e.moodScore)
      })
      let worstDay = -1, worstAvg = 5
      Object.entries(byDay).forEach(([day, scores]) => {
        if (scores.length >= 2) {
          const a = scores.reduce((s, v) => s + v, 0) / scores.length
          if (a < worstAvg) { worstAvg = a; worstDay = Number(day) }
        }
      })
      const days = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays']
      if (worstDay >= 0 && worstAvg <= 2.5)
        insights.push({ message: `${days[worstDay]} tend to be hardest for you. Try to plan extra self-care on those days.`, type: 'neutral' })
    }

    // Check-in frequency praise
    if (entries.length >= 5)
      insights.push({ message: `You've checked in ${entries.length} times. Tracking your mood is itself a form of self-care.`, type: 'positive' })

    return insights.slice(0, 3) // show max 3
  }, [entries])

  // ── Chart data: last 14 entries, oldest first ────────────────────
  const getChartData = useCallback(() => {
    return [...entries].reverse().slice(-14).map(e => ({
      date: new Date(e.timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      score: e.moodScore,
      level: e.triageLevel,
      id: e.id,
    }))
  }, [entries])

  // Most common symptom
  const topSymptom = useCallback(() => {
    const freq: Record<string, number> = {}
    entries.slice(0, 14).forEach(e => e.symptoms.forEach(s => { freq[s] = (freq[s] ?? 0) + 1 }))
    const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1])
    return sorted[0]?.[0] ?? null
  }, [entries])

  return { entries, loaded, addEntry, clearJournal, getInsights, getChartData, topSymptom }
}
