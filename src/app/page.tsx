'use client'
import { useState } from 'react'
import { AssessmentResult, Message } from '@/lib/types'
import { useJournal } from '@/lib/useJournal'
import AssessmentPanel from '@/components/AssessmentPanel'
import ChatInterface from '@/components/ChatInterface'
import ImageUploader from '@/components/ImageUploader'
import JournalView from '@/components/JournalView'
import {
  Brain, Send, Shield, Heart, Loader2,
  MessageSquareHeart, Leaf, ArrowRight, Star,
  BookOpen, Zap,
} from 'lucide-react'

type Step = 'landing' | 'checkin' | 'processing' | 'results' | 'chat' | 'journal'

const MOODS = [
  { emoji: '😔', label: 'Sad or low',         prompt: "I've been feeling really sad and low lately. It's hard to find motivation or joy in things I used to enjoy." },
  { emoji: '😰', label: 'Anxious',             prompt: "I feel anxious and overwhelmed. My mind is racing and I can't seem to calm down." },
  { emoji: '😤', label: 'Angry or frustrated', prompt: "I'm feeling really frustrated and irritable. Small things are setting me off and I'm struggling to manage my reactions." },
  { emoji: '😶', label: 'Numb or empty',       prompt: "I feel numb and disconnected, like I'm just going through the motions. Nothing feels real or meaningful." },
  { emoji: '😓', label: 'Stressed',             prompt: "I'm completely burned out and stressed. Work and life demands are crushing me and I don't know how to cope." },
  { emoji: '😞', label: 'Lonely',              prompt: "I've been feeling incredibly lonely and isolated. Even when I'm around people, I feel disconnected and misunderstood." },
]

export default function Home() {
  const [step, setStep]           = useState<Step>('landing')
  const [userInput, setUserInput] = useState('')
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [assessment, setAssessment]   = useState<AssessmentResult | null>(null)
  const [error, setError]             = useState<string | null>(null)
  const [chatMessages, setChatMessages] = useState<Message[]>([])
  const [charCount, setCharCount]     = useState(0)

  const journal = useJournal()

  const handleMoodSelect = (prompt: string) => { setUserInput(prompt); setCharCount(prompt.length) }
  const handleTextChange = (val: string)    => { setUserInput(val);    setCharCount(val.length) }

  const handleAssess = async () => {
    if (!userInput.trim() && !imageBase64) { setError("Please share how you're feeling, or select a mood above."); return }
    setError(null)
    setStep('processing')
    try {
      const res  = await fetch('/api/assess', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userInput, imageBase64 }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setAssessment(data.assessment)
      // Save to journal automatically
      journal.addEntry(data.assessment, userInput)
      setStep('results')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setStep('checkin')
    }
  }

  const handleStartChat = () => {
    if (!assessment) return
    setChatMessages([{ id: '1', role: 'assistant', content: `${assessment.affirmation}\n\nI've taken a moment to understand what you shared with me. ${assessment.summary}\n\nI'm here with you. What would you like to talk through?`, timestamp: new Date() }])
    setStep('chat')
  }

  const reset = () => { setStep('landing'); setAssessment(null); setUserInput(''); setImageBase64(null); setError(null); setChatMessages([]); setCharCount(0) }

  /* ── Shared top nav ─────────────────────────────────────────────── */
  const TopNav = ({ showJournal = true, onBack }: { showJournal?: boolean; onBack?: () => void }) => (
    <div style={{ padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', position: 'sticky', top: 0, zIndex: 50 }}>
      <button onClick={reset} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div className="anim-breathe" style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--green-mid)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Leaf size={14} style={{ color: 'var(--green)' }} />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)' }}>MindBridge</span>
      </button>
      <div style={{ display: 'flex', gap: 8 }}>
        {showJournal && (
          <button onClick={() => setStep('journal')} className="btn btn-ghost" style={{ padding: '7px 14px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={14} />
            Journal {journal.entries.length > 0 && <span style={{ background: 'var(--green)', color: '#fff', borderRadius: 999, padding: '1px 6px', fontSize: 10, fontWeight: 700 }}>{journal.entries.length}</span>}
          </button>
        )}
        {onBack && (
          <button onClick={onBack} className="btn btn-ghost" style={{ padding: '7px 14px', fontSize: 13 }}>← Back</button>
        )}
      </div>
    </div>
  )

  /* ── JOURNAL ────────────────────────────────────────────────────── */
  if (step === 'journal') return (
    <JournalView
      entries={journal.entries}
      insights={journal.getInsights()}
      chartData={journal.getChartData()}
      topSymptom={journal.topSymptom()}
      onClear={journal.clearJournal}
      onBack={() => setStep('landing')}
    />
  )

  /* ── LANDING ────────────────────────────────────────────────────── */
  if (step === 'landing') return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <nav style={{ padding: '18px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="anim-breathe" style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--green-mid)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Leaf size={18} style={{ color: 'var(--green)' }} />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--ink)' }}>MindBridge</span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button onClick={() => setStep('journal')} className="btn btn-ghost" style={{ padding: '9px 18px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={15} /> My Journal
            {journal.entries.length > 0 && <span style={{ background: 'var(--green)', color: '#fff', borderRadius: 999, padding: '1px 7px', fontSize: 11, fontWeight: 700 }}>{journal.entries.length}</span>}
          </button>
          <button onClick={() => setStep('checkin')} className="btn btn-primary" style={{ padding: '9px 20px', fontSize: 14 }}>
            Start now <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ maxWidth: 760, margin: '0 auto', padding: '72px 24px 48px', textAlign: 'center' }}>
        <div className="anim-fade-up">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 999, marginBottom: 28, background: 'var(--green-light)', border: '1px solid rgba(61,122,90,0.25)', fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>
            <Star size={12} fill="currentColor" /> Powered by Gemma 4 · Free & Private
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.4rem, 6vw, 3.8rem)', fontWeight: 400, color: 'var(--ink)', lineHeight: 1.2, marginBottom: 24 }}>
            You don't have to<br /><em style={{ color: 'var(--green)' }}>figure this out alone.</em>
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--ink-2)', lineHeight: 1.75, maxWidth: 560, margin: '0 auto 36px' }}>
            MindBridge listens without judgment, helps you understand what you're experiencing, and tracks your emotional patterns over time — privately and completely free.
          </p>
          <button onClick={() => setStep('checkin')} className="btn btn-primary" style={{ padding: '14px 36px', fontSize: '1rem', borderRadius: 14 }}>
            <Heart size={18} /> Begin your check-in
          </button>
          <p style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 12 }}>No sign-up · No data stored on servers · No cost</p>
        </div>
      </section>

      {/* Feature cards */}
      <section style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px 60px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 18 }}>
          {[
            { icon: Shield,             color: 'var(--green)',  title: 'Completely private',      body: 'Nothing is stored on servers. Your words stay between you and the AI — no accounts, no tracking.' },
            { icon: MessageSquareHeart, color: 'var(--blue)',   title: 'Empathetic by design',    body: 'Trained to listen with care, validate feelings, and respond with warmth — not clinical coldness.' },
            { icon: BookOpen,           color: 'var(--amber)',  title: 'Mood journal & insights',  body: 'Track your emotional patterns over time. See trends, streaks, and personalized insights — no other AI does this.' },
            { icon: Zap,                color: 'var(--rose)',   title: 'Powered by Gemma 4',      body: 'Google\'s most capable open model with multimodal understanding — analyzes text and images together.' },
          ].map(({ icon: Icon, color, title, body }, i) => (
            <div key={i} className="card anim-fade-up" style={{ padding: 22, animationDelay: `${i * 0.08}s` }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, marginBottom: 12, background: `${color}14`, border: `1.5px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={19} style={{ color }} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--ink)', marginBottom: 6 }}>{title}</h3>
              <p style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.65 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ background: 'var(--bg-warm)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '56px 24px' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--ink)', marginBottom: 8 }}>How it works</h2>
          <p style={{ color: 'var(--ink-3)', marginBottom: 36 }}>Four simple steps — from struggling to supported</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 24 }}>
            {[
              { num: '01', title: 'Share your feelings', body: 'Type freely, tap a mood, or upload a journal page or artwork.' },
              { num: '02', title: 'Get your assessment', body: 'Gemma 4 triages your situation and gives you grounding strategies and resources.' },
              { num: '03', title: 'Keep talking', body: 'Continue the conversation for as long as you need.' },
              { num: '04', title: 'Track over time', body: 'Your mood journal builds automatically — see your patterns and growth.' },
            ].map(({ num, title, body }, i) => (
              <div key={i} className="anim-fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 400, color: 'var(--green)', opacity: 0.3, marginBottom: 6 }}>{num}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--ink)', marginBottom: 5 }}>{title}</h3>
                <p style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.65 }}>{body}</p>
              </div>
            ))}
          </div>
          <button onClick={() => setStep('checkin')} className="btn btn-primary" style={{ marginTop: 36, padding: '12px 30px' }}>Try it now — it's free</button>
        </div>
      </section>

      <footer style={{ padding: '24px', textAlign: 'center', fontSize: 12, color: 'var(--ink-4)' }}>
        Your conversations are never stored. 
The mood journal lives only on your device.
We don't collect, sell, or share any personal data.<br />
        Built for the <a href="https://dev.to/challenges/gemma4" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--green)' }}>Gemma 4 Challenge on DEV.to</a> · Not a medical service ·
        In crisis? Call <strong style={{ color: 'var(--rose)' }}>988</strong> (US) or your local emergency number
      </footer>
    </div>
  )

  /* ── CHECK-IN ───────────────────────────────────────────────────── */
  if (step === 'checkin') return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <TopNav />
      <div style={{ flex: 1, maxWidth: 680, width: '100%', margin: '0 auto', padding: '36px 20px' }}>
        <div className="anim-fade-up">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', color: 'var(--ink)', marginBottom: 6 }}>
            How are you feeling right now?
          </h2>
          <p style={{ color: 'var(--ink-3)', marginBottom: 26, fontSize: 15 }}>There's no right or wrong answer. Share as much or as little as you'd like.</p>

          {/* Mood selector */}
          <div style={{ marginBottom: 18 }}>
            <p style={{ fontSize: 12, color: 'var(--ink-4)', marginBottom: 10, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Quick start</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {MOODS.map(mood => (
                <button key={mood.label} onClick={() => handleMoodSelect(mood.prompt)} style={{
                  padding: '8px 14px', borderRadius: 999, cursor: 'pointer', transition: 'all 0.15s', fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-body)',
                  border: `1.5px solid ${userInput === mood.prompt ? 'var(--green)' : 'var(--border)'}`,
                  background: userInput === mood.prompt ? 'var(--green-light)' : 'var(--bg-card)',
                  color: userInput === mood.prompt ? 'var(--green)' : 'var(--ink-2)',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  {mood.emoji} {mood.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="card-elevated" style={{ padding: 20, marginBottom: 14 }}>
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
              <span style={{ fontSize: 12, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>{charCount} chars</span>
            </div>
          </div>

          {error && (
            <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 14, background: 'var(--rose-light)', color: 'var(--rose)', border: '1px solid rgba(184,64,64,0.25)', fontSize: 14 }} className="anim-fade-in">
              {error}
            </div>
          )}

          <button onClick={handleAssess} disabled={!userInput.trim() && !imageBase64} className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: 15, borderRadius: 12 }}>
            <Send size={16} /> Begin my assessment
          </button>

          <div style={{ marginTop: 14, padding: '12px 16px', borderRadius: 10, textAlign: 'center', background: 'var(--bg-warm)', border: '1px solid var(--border)', fontSize: 12, color: 'var(--ink-4)', lineHeight: 1.6 }}>
            🔒 Processed privately · never stored on servers · not a substitute for professional care ·
            Crisis? Call <strong>988</strong> (US)
          </div>
        </div>
      </div>
    </div>
  )

  /* ── PROCESSING ─────────────────────────────────────────────────── */
  if (step === 'processing') return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <div className="anim-breathe" style={{ width: 80, height: 80, borderRadius: 24, background: 'var(--green-mid)', border: '2px solid rgba(61,122,90,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Brain size={36} style={{ color: 'var(--green)' }} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--ink)', marginBottom: 8 }}>Gemma 4 is listening…</h2>
        <p style={{ color: 'var(--ink-3)', fontSize: 15 }}>Taking a moment to understand what you've shared</p>
      </div>
      <Loader2 size={22} style={{ color: 'var(--green)', animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  /* ── RESULTS ────────────────────────────────────────────────────── */
  if (step === 'results' && assessment) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <TopNav onBack={() => setStep('checkin')} />
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 20px 64px' }} className="anim-fade-up">
        <div style={{ marginBottom: 22 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--ink)', marginBottom: 4 }}>Your check-in results</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <p style={{ fontSize: 13, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)' }}>Powered by Gemma 4 · 31B dense model</p>
            <span style={{ fontSize: 12, color: 'var(--green)', background: 'var(--green-light)', padding: '2px 8px', borderRadius: 999, border: '1px solid rgba(61,122,90,0.2)' }}>
              ✓ Saved to journal
            </span>
          </div>
        </div>
        <AssessmentPanel assessment={assessment} onStartChat={handleStartChat} />
      </div>
    </div>
  )

  /* ── CHAT ───────────────────────────────────────────────────────── */
  if (step === 'chat' && assessment) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <TopNav onBack={() => setStep('results')} />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <ChatInterface initialMessages={chatMessages} triageLevel={assessment.triageLevel} />
      </div>
    </div>
  )

  return null
}
