'use client'
import { useState } from 'react'
import { AssessmentResult, Message } from '@/lib/types'
import AssessmentPanel from '@/components/AssessmentPanel'
import ChatInterface from '@/components/ChatInterface'
import ImageUploader from '@/components/ImageUploader'
import {
  Brain, Send, Shield, Zap, Heart, Loader2,
  MessageSquareHeart, Leaf, ArrowRight, Star
} from 'lucide-react'

type Step = 'landing' | 'checkin' | 'processing' | 'results' | 'chat'

const MOODS = [
  { emoji: '😔', label: 'Sad or low', prompt: "I've been feeling really sad and low lately. It's hard to find motivation or joy in things I used to enjoy." },
  { emoji: '😰', label: 'Anxious', prompt: "I feel anxious and overwhelmed. My mind is racing and I can't seem to calm down." },
  { emoji: '😤', label: 'Angry or frustrated', prompt: "I'm feeling really frustrated and irritable. Small things are setting me off and I'm struggling to manage my reactions." },
  { emoji: '😶', label: 'Numb or empty', prompt: "I feel numb and disconnected, like I'm just going through the motions. Nothing feels real or meaningful." },
  { emoji: '😓', label: 'Stressed', prompt: "I'm completely burned out and stressed. Work and life demands are crushing me and I don't know how to cope." },
  { emoji: '😞', label: 'Lonely', prompt: "I've been feeling incredibly lonely and isolated. Even when I'm around people, I feel disconnected and misunderstood." },
]

export default function Home() {
  const [step, setStep] = useState<Step>('landing')
  const [userInput, setUserInput] = useState('')
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [chatMessages, setChatMessages] = useState<Message[]>([])
  const [charCount, setCharCount] = useState(0)

  const handleMoodSelect = (prompt: string) => {
    setUserInput(prompt)
    setCharCount(prompt.length)
  }

  const handleTextChange = (val: string) => {
    setUserInput(val)
    setCharCount(val.length)
  }

  const handleAssess = async () => {
    if (!userInput.trim() && !imageBase64) {
      setError("Please share how you're feeling, or select a mood above.")
      return
    }
    setError(null)
    setStep('processing')

    try {
      const res = await fetch('/api/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput, imageBase64 }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setAssessment(data.assessment)
      setStep('results')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setStep('checkin')
    }
  }

  const handleStartChat = () => {
    if (!assessment) return
    setChatMessages([{
      id: '1',
      role: 'assistant',
      content: `${assessment.affirmation}\n\nI've taken a moment to understand what you shared with me. ${assessment.summary}\n\nI'm here with you. What would you like to talk through?`,
      timestamp: new Date(),
    }])
    setStep('chat')
  }

  const reset = () => {
    setStep('landing'); setAssessment(null); setUserInput('');
    setImageBase64(null); setError(null); setChatMessages([]); setCharCount(0)
  }

  /* ─────────────────────────── LANDING PAGE ─────────────────────────── */
  if (step === 'landing') return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Nav */}
      <nav style={{
        padding: '18px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-card)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="anim-breathe" style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--green-mid)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Leaf size={18} style={{ color: 'var(--green)' }} />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--ink)' }}>
            MindBridge
          </span>
        </div>
        <button onClick={() => setStep('checkin')} className="btn btn-primary" style={{ padding: '9px 20px', fontSize: 14 }}>
          Start now <ArrowRight size={14} />
        </button>
      </nav>

      {/* Hero */}
      <section style={{ maxWidth: 760, margin: '0 auto', padding: '72px 24px 48px', textAlign: 'center' }}>
        <div className="anim-fade-up">
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 16px', borderRadius: 999, marginBottom: 28,
            background: 'var(--green-light)', border: '1px solid rgba(61,122,90,0.25)',
            fontSize: 13, color: 'var(--green)', fontWeight: 600,
          }}>
            <Star size={12} fill="currentColor" /> Powered by Gemma 4 · Free & Private
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.4rem, 6vw, 3.8rem)',
            fontWeight: 400,
            color: 'var(--ink)',
            lineHeight: 1.2,
            marginBottom: 24,
          }}>
            You don't have to<br />
            <em style={{ color: 'var(--green)' }}>figure this out alone.</em>
          </h1>

          <p style={{ fontSize: '1.1rem', color: 'var(--ink-2)', lineHeight: 1.75, maxWidth: 560, margin: '0 auto 36px' }}>
            MindBridge listens without judgment, helps you understand what you're experiencing,
            and connects you with the right support — privately and completely free.
          </p>

          <button onClick={() => setStep('checkin')} className="btn btn-primary"
            style={{ padding: '14px 36px', fontSize: '1rem', borderRadius: 14 }}>
            <Heart size={18} /> Begin your check-in
          </button>

          <p style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 12 }}>
            No sign-up · No data stored · No cost · Always free
          </p>
        </div>
      </section>

      {/* Feature cards */}
      <section style={{ maxWidth: 860, margin: '0 auto', padding: '0 24px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
          {[
            { icon: Shield,             color: 'var(--green)',  title: 'Completely private',    body: 'Nothing you share is stored. Your words stay between you and the AI — no accounts, no tracking.' },
            { icon: MessageSquareHeart, color: 'var(--blue)',   title: 'Empathetic by design',  body: 'MindBridge is trained to listen with care, validate your feelings, and respond with warmth.' },
            { icon: Zap,                color: 'var(--amber)',  title: 'Immediate support',     body: 'Get an assessment and coping strategies in seconds — available any time of day or night.' },
            { icon: Brain,              color: 'var(--rose)',   title: 'Powered by Gemma 4',    body: 'Google\'s most capable open model family, with advanced reasoning and multimodal understanding.' },
          ].map(({ icon: Icon, color, title, body }, i) => (
            <div key={i} className="card anim-fade-up" style={{ padding: 24, animationDelay: `${i * 0.1}s` }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, marginBottom: 14,
                background: `${color}14`, border: `1.5px solid ${color}25`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={20} style={{ color }} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--ink)', marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 14, color: 'var(--ink-3)', lineHeight: 1.65 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ background: 'var(--bg-warm)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '60px 24px' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--ink)', marginBottom: 8 }}>
            How it works
          </h2>
          <p style={{ color: 'var(--ink-3)', marginBottom: 40 }}>Three simple steps to feel heard and supported</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 24 }}>
            {[
              { num: '01', title: 'Share your feelings', body: 'Type how you feel, or choose a mood — you can even upload a journal page or artwork.' },
              { num: '02', title: 'Get your assessment', body: 'Gemma 4 listens, identifies patterns, and gives you grounding strategies and resources.' },
              { num: '03', title: 'Keep talking', body: 'Continue the conversation as long as you need. MindBridge is here whenever you are.' },
            ].map(({ num, title, body }, i) => (
              <div key={i} className="anim-fade-up" style={{ animationDelay: `${i * 0.12}s` }}>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '2.5rem', fontWeight: 400,
                  color: 'var(--green)', opacity: 0.35, marginBottom: 8,
                }}>{num}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)', marginBottom: 6 }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'var(--ink-3)', lineHeight: 1.65 }}>{body}</p>
              </div>
            ))}
          </div>
          <button onClick={() => setStep('checkin')} className="btn btn-primary"
            style={{ marginTop: 40, padding: '13px 32px' }}>
            Try it now — it's free
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '24px', textAlign: 'center', fontSize: 12, color: 'var(--ink-4)' }}>
        Built for the <a href="https://dev.to/challenges/gemma4" target="_blank" rel="noopener noreferrer"
          style={{ color: 'var(--green)' }}>Gemma 4 Challenge on DEV.to</a> · Not a medical service ·
        In crisis? Call <strong style={{ color: 'var(--rose)' }}>988</strong> (US) or your local emergency number
      </footer>
    </div>
  )

  /* ─────────────────────────── CHECK-IN ─────────────────────────── */
  if (step === 'checkin') return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{
        padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '1px solid var(--border)', background: 'var(--bg-card)',
      }}>
        <button onClick={reset} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-3)' }}>
          <Leaf size={16} style={{ color: 'var(--green)' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)' }}>MindBridge</span>
        </button>
      </div>

      <div style={{ flex: 1, maxWidth: 680, width: '100%', margin: '0 auto', padding: '40px 20px' }}>
        <div className="anim-fade-up">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', color: 'var(--ink)', marginBottom: 8 }}>
            How are you feeling right now?
          </h2>
          <p style={{ color: 'var(--ink-3)', marginBottom: 28, fontSize: 15 }}>
            There's no right or wrong answer. Share as much or as little as you'd like.
          </p>

          {/* Quick mood selector */}
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 13, color: 'var(--ink-4)', marginBottom: 10, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Quick start — tap a mood
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {MOODS.map(mood => (
                <button key={mood.label}
                  onClick={() => handleMoodSelect(mood.prompt)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: `1.5px solid ${userInput === mood.prompt ? 'var(--green)' : 'var(--border)'}`,
                    background: userInput === mood.prompt ? 'var(--green-light)' : 'var(--bg-card)',
                    color: userInput === mood.prompt ? 'var(--green)' : 'var(--ink-2)',
                    fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                  {mood.emoji} {mood.label}
                </button>
              ))}
            </div>
          </div>

          {/* Text input card */}
          <div className="card-elevated" style={{ padding: 20, marginBottom: 16 }}>
            <textarea
              value={userInput}
              onChange={e => handleTextChange(e.target.value)}
              placeholder="Tell me what's been on your mind. What are you going through? How long has it been like this?..."
              rows={6}
              className="input"
              style={{ border: 'none', background: 'transparent', padding: 0, fontSize: 15, lineHeight: 1.75, boxShadow: 'none' }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <ImageUploader onImageSelect={setImageBase64} selectedImage={imageBase64} />
              <span style={{ fontSize: 12, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                {charCount} chars
              </span>
            </div>
          </div>

          {error && (
            <div className="anim-fade-in" style={{
              padding: '12px 16px', borderRadius: 10, marginBottom: 16,
              background: 'var(--rose-light)', color: 'var(--rose)',
              border: '1px solid rgba(184,64,64,0.25)', fontSize: 14,
            }}>
              {error}
            </div>
          )}

          <button
            onClick={handleAssess}
            disabled={!userInput.trim() && !imageBase64}
            className="btn btn-primary w-full"
            style={{ width: '100%', padding: '14px', fontSize: 15, borderRadius: 12 }}>
            <Send size={16} /> Begin my assessment
          </button>

          <div style={{
            marginTop: 16, padding: '12px 16px', borderRadius: 10, textAlign: 'center',
            background: 'var(--bg-warm)', border: '1px solid var(--border)',
            fontSize: 12, color: 'var(--ink-4)', lineHeight: 1.6,
          }}>
            🔒 Your words are processed privately and never stored. This is not a substitute for professional mental health care.
            If you're in crisis, please call <strong>988</strong> (US) or your local emergency number.
          </div>
        </div>
      </div>
    </div>
  )

  /* ─────────────────────────── PROCESSING ─────────────────────────── */
  if (step === 'processing') return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24,
    }}>
      <div className="anim-breathe" style={{
        width: 80, height: 80, borderRadius: 24,
        background: 'var(--green-mid)', border: '2px solid rgba(61,122,90,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Brain size={36} style={{ color: 'var(--green)' }} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--ink)', marginBottom: 8 }}>
          Gemma 4 is listening…
        </h2>
        <p style={{ color: 'var(--ink-3)', fontSize: 15 }}>Taking a moment to truly understand what you've shared</p>
      </div>
      <Loader2 size={22} style={{ color: 'var(--green)', animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); }}`}</style>
    </div>
  )

  /* ─────────────────────────── RESULTS ─────────────────────────── */
  if (step === 'results' && assessment) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{
        padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)', background: 'var(--bg-card)',
        position: 'sticky', top: 0, zIndex: 40,
      }}>
        <button onClick={reset} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Leaf size={16} style={{ color: 'var(--green)' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--ink)' }}>MindBridge</span>
        </button>
        <button onClick={reset} className="btn btn-ghost" style={{ padding: '7px 16px', fontSize: 13 }}>
          New check-in
        </button>
      </div>

      <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 20px 64px' }} className="anim-fade-up">
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--ink)', marginBottom: 4 }}>
            Your check-in results
          </h2>
          <p style={{ fontSize: 14, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)' }}>Powered by Gemma 4 · 31B dense model</p>
        </div>
        <AssessmentPanel assessment={assessment} onStartChat={handleStartChat} />
      </div>
    </div>
  )

  /* ─────────────────────────── CHAT ─────────────────────────── */
  if (step === 'chat' && assessment) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <div style={{
        padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', flexShrink: 0,
      }}>
        <button onClick={reset} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Leaf size={15} style={{ color: 'var(--green)' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--ink)' }}>MindBridge</span>
        </button>
        <button onClick={() => setStep('results')} className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 12 }}>
          ← Back to results
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <ChatInterface initialMessages={chatMessages} triageLevel={assessment.triageLevel} />
      </div>
    </div>
  )

  return null
}
