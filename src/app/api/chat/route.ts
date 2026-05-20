import { NextRequest, NextResponse } from 'next/server'
import { continueConversation, GemmaMessage } from '@/lib/gemma'
import { TriageLevel } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const { conversationHistory, userMessage, triageLevel } = await req.json() as {
      conversationHistory: GemmaMessage[]
      userMessage: string
      triageLevel: TriageLevel
    }

    if (!userMessage?.trim()) {
      return NextResponse.json({ error: 'Message cannot be empty.' }, { status: 400 })
    }

    const response = await continueConversation(conversationHistory, userMessage, triageLevel)
    return NextResponse.json({ response })
  } catch (err: unknown) {
    console.error('[chat]', err)
    const msg = err instanceof Error ? err.message : 'Chat failed. Please try again.'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
