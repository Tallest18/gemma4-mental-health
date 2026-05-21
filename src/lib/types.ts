export type TriageLevel = 'low' | 'moderate' | 'high' | 'crisis'

export interface AssessmentResult {
  triageLevel: TriageLevel
  summary: string
  symptoms: string[]
  copingStrategies: string[]
  resources: Resource[]
  followUpQuestions: string[]
  affirmation: string
  disclaimer: string
}

export interface Resource {
  name: string
  description: string
  contact: string
  type: 'hotline' | 'online' | 'app' | 'exercise'
  available247: boolean
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  imageData?: string
  assessment?: AssessmentResult
}

export interface JournalEntry {
  id: string
  date: string        // "2026-05-21"
  timestamp: number   // Unix ms
  triageLevel: TriageLevel
  moodScore: number   // 4=low concern, 3=moderate, 2=high, 1=crisis
  summary: string
  affirmation: string
  symptoms: string[]
  userInput: string
}

export interface MoodInsight {
  message: string
  type: 'positive' | 'warning' | 'neutral'
}
