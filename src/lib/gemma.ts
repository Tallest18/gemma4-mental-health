import { AssessmentResult, TriageLevel } from './types'

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
// Gemma 4 31B dense model — best reasoning for nuanced emotional language
const MODEL = 'google/gemma-3-27b-it'

export interface GemmaMessage {
  role: 'user' | 'assistant' | 'system'
  content: string | ContentPart[]
}

interface ContentPart {
  type: 'text' | 'image_url'
  text?: string
  image_url?: { url: string }
}

async function callGemma(messages: GemmaMessage[]): Promise<string> {
  // API key lives ONLY on the server via environment variable
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is not set. Add it to your .env.local file.')

  const res = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'MindBridge Mental Health AI',
    },
    body: JSON.stringify({ model: MODEL, messages, max_tokens: 2048, temperature: 0.7 }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `OpenRouter error: ${res.status}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content ?? ''
}

export async function performInitialAssessment(
  userInput: string,
  imageBase64: string | null
): Promise<AssessmentResult> {
  const system = `You are MindBridge, a compassionate mental health first responder AI powered by Gemma 4.
Your role is to provide empathetic, non-judgmental support and help people understand their mental health symptoms.

CRITICAL RULES:
- You are NOT a therapist or doctor. Always recommend professional help for serious concerns.
- Any mention of self-harm or suicidal thoughts → immediately set triageLevel to "crisis"
- Use warm, trauma-informed, non-clinical language
- Validate feelings before anything else

Respond ONLY with a valid JSON object — no markdown, no explanation:
{
  "triageLevel": "low" | "moderate" | "high" | "crisis",
  "summary": "2-3 warm sentences reflecting what they shared",
  "symptoms": ["up to 5 patterns or experiences you noticed"],
  "copingStrategies": ["4 practical, specific strategies for right now"],
  "resources": [
    {
      "name": "Resource name",
      "description": "One sentence",
      "contact": "phone number or URL",
      "type": "hotline" | "online" | "app" | "exercise",
      "available247": true | false
    }
  ],
  "followUpQuestions": ["2 gentle questions to understand better"],
  "affirmation": "One genuine, specific affirmation (not generic)",
  "disclaimer": "Brief reminder this is AI support, not professional care"
}

Triage guide:
- low: mild stress, everyday worries
- moderate: anxiety, low mood, sleep issues, relationship strain
- high: severe anxiety/depression, trauma, major crisis, panic attacks
- crisis: suicidal ideation, self-harm, immediate danger → ALWAYS include 988 as first resource`

  const content: ContentPart[] = imageBase64
    ? [
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
        { type: 'text', text: userInput || 'Please analyze this image for emotional and mental health context.' },
      ]
    : [{ type: 'text', text: userInput }]

  const messages: GemmaMessage[] = [
    { role: 'system', content: system },
    { role: 'user', content: content },
  ]

  const raw = await callGemma(messages)
  const match = raw.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('Gemma 4 returned an unexpected format. Please try again.')
  return JSON.parse(match[0]) as AssessmentResult
}

export async function continueConversation(
  history: GemmaMessage[],
  userMessage: string,
  triageLevel: TriageLevel
): Promise<string> {
  const system = `You are MindBridge, a compassionate mental health support AI powered by Gemma 4.
Current triage level: ${triageLevel}.

Guidelines:
- Keep responses concise (2-3 paragraphs max) and warm
- Always validate feelings first: "It sounds like...", "I hear that..."
- Ask one clarifying question per response
- For "high" or "crisis": gently redirect to professional help + crisis lines
- Crisis level: prioritize 988 Suicide & Crisis Lifeline in every response
- You are a bridge to professional care, not a replacement

Never minimize. Never lecture. Just listen, reflect, and guide.`

  const messages: GemmaMessage[] = [
    { role: 'system', content: system },
    ...history,
    { role: 'user', content: userMessage },
  ]

  return await callGemma(messages)
}
