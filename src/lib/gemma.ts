import { AssessmentResult, TriageLevel } from './types'

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'
const GEMMA4_MODEL = 'google/gemma-3-27b-it' // Gemma 4 31B via OpenRouter

export interface GemmaMessage {
  role: 'user' | 'assistant' | 'system'
  content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>
}

export async function callGemma4(
  messages: GemmaMessage[],
  apiKey: string
): Promise<string> {
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'MindBridge Mental Health AI',
    },
    body: JSON.stringify({
      model: GEMMA4_MODEL,
      messages,
      max_tokens: 2048,
      temperature: 0.7,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error?.message || 'Failed to call Gemma 4 API')
  }

  const data = await response.json()
  return data.choices[0]?.message?.content || ''
}

export async function performInitialAssessment(
  userInput: string,
  imageBase64: string | null,
  apiKey: string
): Promise<AssessmentResult> {
  const systemPrompt = `You are MindBridge, a compassionate mental health first responder AI powered by Gemma 4. 
Your role is to provide empathetic, non-judgmental support while helping people understand their mental health symptoms and connecting them with appropriate resources.

IMPORTANT GUIDELINES:
- You are NOT a therapist or medical professional
- Always recommend professional help for serious concerns
- Be warm, gentle, and validating in tone
- For ANY mention of self-harm or suicide, immediately elevate to CRISIS level
- Use trauma-informed language

Analyze the user's input and respond ONLY with a valid JSON object matching this exact structure:
{
  "triageLevel": "low" | "moderate" | "high" | "crisis",
  "summary": "Empathetic 2-3 sentence summary of what they're experiencing",
  "symptoms": ["symptom1", "symptom2", "symptom3"],
  "copingStrategies": ["strategy1", "strategy2", "strategy3", "strategy4"],
  "resources": [
    {
      "name": "Resource Name",
      "description": "Brief description",
      "contact": "phone/website/app name",
      "type": "hotline" | "online" | "app" | "exercise",
      "available247": true | false
    }
  ],
  "followUpQuestions": ["question1", "question2"],
  "affirmation": "A short, genuine affirmation for the person",
  "disclamer": "Short reminder that this is AI support, not professional medical advice"
}

Triage levels:
- low: Mild stress, general wellness concerns
- moderate: Anxiety, depression symptoms, relationship issues, sleep problems
- high: Severe anxiety, depression, trauma symptoms, major life crisis  
- crisis: Suicidal ideation, self-harm, immediate danger

Always include 3-5 resources relevant to their situation. Include at least one hotline if level is "high" or "crisis".`

  const userContent: GemmaMessage['content'] = imageBase64
    ? [
        {
          type: 'image_url',
          image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
        },
        {
          type: 'text',
          text: userInput || 'Please analyze this image and the emotions/mental health concerns visible.',
        },
      ]
    : userInput

  const messages: GemmaMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userContent },
  ]

  const response = await callGemma4(messages, apiKey)

  // Parse JSON from response
  const jsonMatch = response.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Invalid response format from Gemma 4')

  const parsed = JSON.parse(jsonMatch[0]) as AssessmentResult
  return parsed
}

export async function continueConversation(
  conversationHistory: GemmaMessage[],
  userMessage: string,
  triageLevel: TriageLevel,
  apiKey: string
): Promise<string> {
  const systemPrompt = `You are MindBridge, a compassionate mental health support AI powered by Gemma 4.
The user's current triage level is: ${triageLevel}. 

Continue providing warm, empathetic support. Keep responses concise (2-4 paragraphs max).
- Validate their feelings before offering advice
- Ask clarifying questions to better understand
- Gently suggest professional help when appropriate
- If triage level is "crisis", prioritize connecting them to immediate help (988 Suicide & Crisis Lifeline)
- Use "I" statements to show you're listening: "It sounds like...", "I hear that..."
- Never minimize their experience

You are NOT a replacement for professional mental health care. Remind them of this gently when relevant.`

  const messages: GemmaMessage[] = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory,
    { role: 'user', content: userMessage },
  ]

  return await callGemma4(messages, apiKey)
}
