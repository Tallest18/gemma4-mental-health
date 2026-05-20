import { NextRequest, NextResponse } from 'next/server'
import { performInitialAssessment } from '@/lib/gemma'

export async function POST(req: NextRequest) {
  try {
    const { userInput, imageBase64 } = await req.json()

    if (!userInput?.trim() && !imageBase64) {
      return NextResponse.json({ error: 'Please describe how you are feeling.' }, { status: 400 })
    }

    const assessment = await performInitialAssessment(userInput || '', imageBase64 || null)
    return NextResponse.json({ assessment })
  } catch (err: unknown) {
    console.error('[assess]', err)
    const msg = err instanceof Error ? err.message : 'Assessment failed. Please try again.'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
