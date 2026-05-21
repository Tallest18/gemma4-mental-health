import { JournalEntry, AssessmentResult, MoodInsight, TriageLevel } from './types'

const KEY = 'mindbridge_journal'

const SCORE: Record<TriageLevel, number> = {
  low: 4,
  moderate: 3,
  high: 2,
  crisis: 1,
}

// ── Read / Write ──────────────────────────────────────────────────────────────

export function getJournal(): JournalEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as JournalEntry[]) : []
  } catch {
    return []
  }
}

export function saveEntry(assessment: AssessmentResult, userInput: string): JournalEntry {
  const entries = getJournal()
  const now = new Date()

  const entry: JournalEntry = {
    id: `${Date.now()}`,
    date: now.toISOString().split('T')[0],
    timestamp: now.getTime(),
    triageLevel: assessment.triageLevel,
    moodScore: SCORE[assessment.triageLevel],
    summary: assessment.summary,
    affirmation: assessment.affirmation,
    symptoms: assessment.symptoms ?? [],
    userInput,
  }

  // Keep latest 90 entries
  const updated = [entry, ...entries].slice(0, 90)
  localStorage.setItem(KEY, JSON.stringify(updated))
  return entry
}

export function clearJournal(): void {
  localStorage.removeItem(KEY)
}

// ── Analytics ─────────────────────────────────────────────────────────────────

export function getMoodInsights(entries: JournalEntry[]): MoodInsight[] {
  if (entries.length === 0) return []
  const insights: MoodInsight[] = []

  // Streak
  const streak = getCheckInStreak(entries)
  if (streak >= 7)
    insights.push({ message: `🔥 ${streak}-day check-in streak! Showing up for yourself matters.`, type: 'positive' })
  else if (streak >= 3)
    insights.push({ message: `✨ ${streak} days in a row — consistency is self-care.`, type: 'positive' })

  // Recent trend (last 7 vs previous 7)
  const last7 = entries.slice(0, 7)
  const prev7 = entries.slice(7, 14)
  if (last7.length >= 3 && prev7.length >= 3) {
    const avgLast = avg(last7.map(e => e.moodScore))
    const avgPrev = avg(prev7.map(e => e.moodScore))
    const diff = avgLast - avgPrev
    if (diff >= 0.5)
      insights.push({ message: '📈 Your mood has been improving this week compared to last week.', type: 'positive' })
    else if (diff <= -0.5)
      insights.push({ message: '📉 Your mood has dipped compared to last week. Consider reaching out for support.', type: 'warning' })
  }

  // Most common feeling
  const allSymptoms = entries.flatMap(e => e.symptoms)
  const topSymptom = mostCommon(allSymptoms)
  if (topSymptom)
    insights.push({ message: `🔍 Your most recurring pattern is "${topSymptom}". Awareness is the first step.`, type: 'neutral' })

  // Crisis alert
  const recentCrisis = entries.slice(0, 7).filter(e => e.triageLevel === 'crisis')
  if (recentCrisis.length >= 2)
    insights.push({ message: '🆘 You\'ve had multiple crisis check-ins recently. Please reach out to a professional or call 988.', type: 'warning' })

  // Worst day of week
  const dayMap: Record<string, number[]> = {}
  entries.forEach(e => {
    const day = new Date(e.timestamp).toLocaleDateString('en-US', { weekday: 'long' })
    if (!dayMap[day]) dayMap[day] = []
    dayMap[day].push(e.moodScore)
  })
  const dayAvgs = Object.entries(dayMap)
    .filter(([, scores]) => scores.length >= 2)
    .map(([day, scores]) => ({ day, avg: avg(scores) }))
  if (dayAvgs.length > 1) {
    const worst = dayAvgs.sort((a, b) => a.avg - b.avg)[0]
    if (worst.avg <= 2.5)
      insights.push({ message: `📅 You tend to feel lowest on ${worst.day}s. Plan extra self-care then.`, type: 'neutral' })
  }

  return insights.slice(0, 4)
}

export function getChartData(entries: JournalEntry[]): { date: string; score: number; level: TriageLevel }[] {
  // Return last 14 entries in chronological order for the chart
  return [...entries]
    .slice(0, 14)
    .reverse()
    .map(e => ({
      date: new Date(e.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: e.moodScore,
      level: e.triageLevel,
    }))
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function avg(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0) / nums.length
}

function mostCommon(arr: string[]): string | null {
  if (!arr.length) return null
  const freq: Record<string, number> = {}
  arr.forEach(s => { freq[s] = (freq[s] ?? 0) + 1 })
  return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

function getCheckInStreak(entries: JournalEntry[]): number {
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
    } else {
      break
    }
  }
  return streak
}
