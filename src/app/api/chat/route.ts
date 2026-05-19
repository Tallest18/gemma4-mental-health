import { NextRequest, NextResponse } from 'next/server'
import { continueConversation, GemmaMessage } from '@/lib/gemma'
import { TriageLevel } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const { conversationHistory, userMessage, triageLevel, apiKey } = await req.json() as {
      conversationHistory: GemmaMessage[]
      userMessage: string
      triageLevel: TriageLevel
      apiKey: string
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenRouter API key is required.' },
        { status: 400 }
      )
    }

    const response = await continueConversation(
      conversationHistory,
      userMessage,
      triageLevel,
      apiKey
    )

    return NextResponse.json({ response })
  } catch (error: unknown) {
    console.error('Chat error:', error)
    const message = error instanceof Error ? error.message : 'Chat failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
