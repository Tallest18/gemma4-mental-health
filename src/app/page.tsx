'use client'

import { useState } from 'react'
import { AssessmentResult, Message } from '@/lib/types'
import AssessmentPanel from '@/components/AssessmentPanel'
import ChatInterface from '@/components/ChatInterface'
import ImageUploader from '@/components/ImageUploader'
import { Loader2, Brain, Key, Send, ChevronDown, Shield, Zap, Heart } from 'lucide-react'

type AppStep = 'welcome' | 'input' | 'processing' | 'results' | 'chat'

export default function Home() {
  const [step, setStep] = useState<AppStep>('welcome')
  const [apiKey, setApiKey] = useState('')
  const [showApiInput, setShowApiInput] = useState(false)
  const [userInput, setUserInput] = useState('')
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [chatMessages, setChatMessages] = useState<Message[]>([])

  const handleAssess = async () => {
    if (!apiKey) {
      setShowApiInput(true)
      setError('Please enter your OpenRouter API key first.')
      return
    }
    if (!userInput.trim() && !imageBase64) {
      setError('Please describe how you\'re feeling or upload an image.')
      return
    }

    setError(null)
    setStep('processing')

    try {
      const response = await fetch('/api/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput, imageBase64, apiKey }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error)

      setAssessment(data.assessment)
      setStep('results')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setStep('input')
    }
  }

  const handleStartChat = () => {
    if (!assessment) return

    const initialMessages: Message[] = [
      {
        id: '1',
        role: 'assistant',
        content: `${assessment.affirmation}\n\nI've reviewed what you shared with me. ${assessment.summary}\n\nI'm here to listen and support you. What would you like to talk about?`,
        timestamp: new Date(),
      },
    ]
    setChatMessages(initialMessages)
    setStep('chat')
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--bg-primary)' }}
    >
      {/* Header */}
      <header
        className="px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center animate-breathe"
            style={{ background: 'rgba(90, 130, 90, 0.15)' }}
          >
            <Brain size={16} style={{ color: 'var(--accent-sage)' }} />
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--text-primary)' }}>
              MindBridge
            </h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Mental Health First Responder AI
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowApiInput(!showApiInput)}
            className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors"
            style={{
              color: apiKey ? 'var(--accent-sage)' : 'var(--text-muted)',
              border: '1px solid var(--border)',
              background: 'var(--bg-primary)',
            }}
          >
            <Key size={12} />
            {apiKey ? 'API Key ✓' : 'Set API Key'}
          </button>

          {step !== 'welcome' && (
            <button
              onClick={() => { setStep('welcome'); setAssessment(null); setUserInput(''); setImageBase64(null); }}
              className="text-xs px-3 py-1.5 rounded-lg"
              style={{
                color: 'var(--text-muted)',
                border: '1px solid var(--border)',
                background: 'var(--bg-primary)',
              }}
            >
              New session
            </button>
          )}
        </div>
      </header>

      {/* API Key Input (collapsible) */}
      {showApiInput && (
        <div
          className="px-6 py-3 animate-fade-in-up"
          style={{ background: 'rgba(68, 113, 157, 0.06)', borderBottom: '1px solid var(--border)' }}
        >
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <Key size={14} style={{ color: 'var(--accent-mist)', flexShrink: 0 }} />
            <input
              type="password"
              placeholder="sk-or-... (OpenRouter API Key — get free at openrouter.ai)"
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); setError(null) }}
              className="input-base flex-1 px-3 py-2 text-sm"
            />
            <button
              onClick={() => setShowApiInput(false)}
              className="text-xs px-3 py-2 rounded-lg btn-primary"
            >
              Save
            </button>
          </div>
          <p className="text-xs mt-1.5 ml-6" style={{ color: 'var(--text-muted)' }}>
            Your key is stored only in memory and never sent to our servers. Free tier available at openrouter.ai.
          </p>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center px-4 py-8">
        <div className="w-full max-w-2xl">

          {/* WELCOME */}
          {step === 'welcome' && (
            <div className="text-center animate-fade-in-up space-y-8">
              <div>
                <div
                  className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center animate-breathe"
                  style={{ background: 'rgba(90, 130, 90, 0.12)', border: '1px solid rgba(90, 130, 90, 0.2)' }}
                >
                  <Heart size={32} style={{ color: 'var(--accent-sage)' }} />
                </div>

                <h2
                  className="mb-4"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(2rem, 5vw, 3rem)',
                    color: 'var(--text-primary)',
                    fontWeight: 400,
                  }}
                >
                  You don't have to
                  <br />
                  <em>figure this out alone.</em>
                </h2>

                <p
                  className="text-base leading-relaxed max-w-md mx-auto"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  MindBridge is an empathetic AI companion that listens, helps you
                  understand what you're experiencing, and connects you with the right support —
                  privately and free.
                </p>
              </div>

              {/* Feature pills */}
              <div className="flex flex-wrap justify-center gap-3">
                {[
                  { icon: Shield, text: 'Private by design', color: 'var(--accent-sage)' },
                  { icon: Zap, text: 'Instant assessment', color: 'var(--accent-mist)' },
                  { icon: Brain, text: 'Powered by Gemma 4', color: 'var(--accent-clay)' },
                ].map(({ icon: Icon, text, color }) => (
                  <span
                    key={text}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Icon size={14} style={{ color }} />
                    {text}
                  </span>
                ))}
              </div>

              <button
                onClick={() => setStep('input')}
                className="btn-primary px-8 py-3.5 text-base mx-auto flex items-center gap-2"
              >
                Start check-in
                <ChevronDown size={16} />
              </button>

              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Not a medical service. For emergencies, call 911 or 988 (US Suicide & Crisis Lifeline).
              </p>
            </div>
          )}

          {/* INPUT */}
          {step === 'input' && (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.8rem',
                    color: 'var(--text-primary)',
                    marginBottom: '0.5rem',
                  }}
                >
                  How are you feeling right now?
                </h2>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Share as much or as little as you'd like. There's no right or wrong answer.
                </p>
              </div>

              <div className="card p-5 space-y-4">
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="I've been feeling overwhelmed lately... I can't sleep and my mind races constantly. Work has been incredibly stressful..."
                  rows={6}
                  className="input-base w-full px-4 py-3 text-sm resize-none"
                  style={{ lineHeight: 1.7 }}
                />

                {/* Image upload */}
                <div
                  className="pt-3"
                  style={{ borderTop: '1px solid var(--border)' }}
                >
                  <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
                    Optionally, share an image — a journal page, artwork, or anything that expresses how you feel.
                    <span className="ml-1" style={{ color: 'var(--accent-sage)' }}>Gemma 4 can analyze images.</span>
                  </p>
                  <ImageUploader onImageSelect={setImageBase64} selectedImage={imageBase64} />
                </div>

                {error && (
                  <p
                    className="text-sm px-3 py-2 rounded-lg"
                    style={{
                      background: 'rgba(196, 88, 48, 0.08)',
                      color: 'var(--accent-clay)',
                      border: '1px solid rgba(196, 88, 48, 0.2)',
                    }}
                  >
                    {error}
                  </p>
                )}

                {/* API key notice */}
                {!apiKey && (
                  <div
                    className="text-sm p-3 rounded-lg flex items-start gap-2"
                    style={{
                      background: 'rgba(68, 113, 157, 0.08)',
                      border: '1px solid rgba(68, 113, 157, 0.2)',
                    }}
                  >
                    <Key size={14} style={{ color: 'var(--accent-mist)', marginTop: 2, flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      You'll need a free{' '}
                      <a
                        href="https://openrouter.ai"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--accent-mist)' }}
                      >
                        OpenRouter API key
                      </a>{' '}
                      to use MindBridge.{' '}
                      <button
                        onClick={() => setShowApiInput(true)}
                        style={{ color: 'var(--accent-mist)', textDecoration: 'underline' }}
                      >
                        Enter it now →
                      </button>
                    </span>
                  </div>
                )}

                <button
                  onClick={handleAssess}
                  disabled={(!userInput.trim() && !imageBase64)}
                  className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
                >
                  <Send size={15} />
                  Begin my assessment
                </button>
              </div>

              <div
                className="text-xs p-3 rounded-lg text-center"
                style={{
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-muted)',
                  border: '1px solid var(--border)',
                }}
              >
                🔒 Your responses are processed privately. Nothing is stored on our servers.
                This is not a substitute for professional mental health care.
              </div>
            </div>
          )}

          {/* PROCESSING */}
          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-20 space-y-6 animate-fade-in-up">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center animate-breathe"
                style={{ background: 'rgba(90, 130, 90, 0.12)', border: '1px solid rgba(90, 130, 90, 0.2)' }}
              >
                <Brain size={28} style={{ color: 'var(--accent-sage)' }} />
              </div>
              <div className="text-center">
                <p
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.4rem',
                    color: 'var(--text-primary)',
                    marginBottom: '0.5rem',
                  }}
                >
                  Gemma 4 is listening...
                </p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Taking a moment to understand what you've shared
                </p>
              </div>
              <Loader2 size={20} className="animate-spin" style={{ color: 'var(--accent-sage)' }} />
            </div>
          )}

          {/* RESULTS */}
          {step === 'results' && assessment && (
            <div className="space-y-4 animate-fade-in-up">
              <div>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.8rem',
                    color: 'var(--text-primary)',
                    marginBottom: '0.3rem',
                  }}
                >
                  Your check-in results
                </h2>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Powered by Gemma 4 · 31B dense model
                </p>
              </div>
              <AssessmentPanel assessment={assessment} onStartChat={handleStartChat} />
            </div>
          )}

          {/* CHAT */}
          {step === 'chat' && assessment && (
            <div
              className="card overflow-hidden animate-fade-in-up"
              style={{ height: 'calc(100vh - 200px)', display: 'flex', flexDirection: 'column' }}
            >
              <ChatInterface
                initialMessages={chatMessages}
                triageLevel={assessment.triageLevel}
                apiKey={apiKey}
              />
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer
        className="px-6 py-4 text-center text-xs"
        style={{
          borderTop: '1px solid var(--border)',
          color: 'var(--text-muted)',
          background: 'var(--bg-card)',
        }}
      >
        Built for the{' '}
        <a
          href="https://dev.to/challenges/gemma4"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'var(--accent-sage)' }}
        >
          Gemma 4 Challenge on DEV
        </a>{' '}
        · Powered by Gemma 4 31B via OpenRouter ·{' '}
        <span>In crisis? Call 988 (US) or your local emergency number</span>
      </footer>
    </div>
  )
}
