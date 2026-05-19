export type TriageLevel = 'low' | 'moderate' | 'high' | 'crisis'

export interface AssessmentResult {
  triageLevel: TriageLevel
  summary: string
  symptoms: string[]
  copingStrategies: string[]
  resources: Resource[]
  followUpQuestions: string[]
  affirmation: string
  disclamer: string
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

export interface SessionState {
  messages: Message[]
  currentStep: 'welcome' | 'input' | 'processing' | 'results' | 'chat'
  triageLevel?: TriageLevel
}
