import { NextRequest, NextResponse } from 'next/server'
import { performInitialAssessment } from '@/lib/gemma'

export async function POST(req: NextRequest) {
  try {
    const { userInput, imageBase64, apiKey } = await req.json()

    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenRouter API key is required. Get a free key at openrouter.ai' },
        { status: 400 }
      )
    }

    if (!userInput && !imageBase64) {
      return NextResponse.json(
        { error: 'Please provide text input or an image.' },
        { status: 400 }
      )
    }

    const assessment = await performInitialAssessment(
      userInput || '',
      imageBase64 || null,
      apiKey
    )

    return NextResponse.json({ assessment })
  } catch (error: unknown) {
    console.error('Assessment error:', error)
    const message = error instanceof Error ? error.message : 'Assessment failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
