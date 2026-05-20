'use client'
import { useState, useRef, useEffect } from 'react'
import { Message, TriageLevel } from '@/lib/types'
import { GemmaMessage } from '@/lib/gemma'
import { Send, Loader2, Sparkles, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import TriageBadge from './TriageBadge'

interface Props {
  initialMessages: Message[]
  triageLevel: TriageLevel
}

export default function ChatInterface({ initialMessages, triageLevel }: Props) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 130) + 'px'
  }, [input])

  const buildHistory = (msgs: Message[]): GemmaMessage[] =>
    msgs.map(m => ({ role: m.role, content: m.content }))

  const send = async () => {
    if (!input.trim() || loading) return
    const text = input.trim()

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() }
    const next = [...messages, userMsg]
    setMessages(next)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationHistory: buildHistory(messages), userMessage: text, triageLevel }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setMessages([...next, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      }])
    } catch {
      setMessages([...next, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having a moment of difficulty connecting. Please try again — I'm here with you. If you need immediate support, please call **988** (US) or your local crisis line.",
        timestamp: new Date(),
      }])
    } finally {
      setLoading(false)
    }
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{
        padding: '14px 20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--bg-card)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="anim-breathe" style={{
            width: 36, height: 36, borderRadius: 12,
            background: 'var(--green-mid)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Sparkles size={16} style={{ color: 'var(--green)' }} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--ink)', lineHeight: 1.2 }}>MindBridge</div>
            <div style={{ fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)' }}>Gemma 4 · 31B · always here</div>
          </div>
        </div>
        <TriageBadge level={triageLevel} />
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {messages.map((msg) => {
          const isAI = msg.role === 'assistant'
          return (
            <div key={msg.id}
              className={isAI ? 'anim-slide-l' : 'anim-slide-r'}
              style={{ display: 'flex', gap: 10, flexDirection: isAI ? 'row' : 'row-reverse' }}>
              {/* Avatar */}
              <div style={{
                width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                background: isAI ? 'var(--green-mid)' : 'var(--blue-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {isAI
                  ? <Sparkles size={14} style={{ color: 'var(--green)' }} />
                  : <User size={14} style={{ color: 'var(--blue)' }} />}
              </div>
              {/* Bubble */}
              <div style={{
                maxWidth: '78%',
                padding: '12px 16px',
                borderRadius: isAI ? '4px 18px 18px 18px' : '18px 4px 18px 18px',
                background: isAI ? 'var(--bg-card)' : 'var(--blue-light)',
                border: `1px solid ${isAI ? 'var(--border)' : 'rgba(58,111,168,0.2)'}`,
                boxShadow: 'var(--shadow-sm)',
              }}>
                <div className="prose" style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.65 }}>
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 6, textAlign: isAI ? 'left' : 'right', fontFamily: 'var(--font-mono)' }}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          )
        })}

        {/* Typing indicator */}
        {loading && (
          <div className="anim-slide-l" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10, flexShrink: 0,
              background: 'var(--green-mid)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Sparkles size={14} style={{ color: 'var(--green)' }} />
            </div>
            <div style={{
              padding: '14px 18px', borderRadius: '4px 18px 18px 18px',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: 2,
            }}>
              <span className="dot" /><span className="dot" /><span className="dot" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Crisis ribbon */}
      {triageLevel === 'crisis' && (
        <div style={{
          padding: '8px 20px', textAlign: 'center', fontSize: 12, fontWeight: 600,
          background: 'var(--rose-light)', color: 'var(--rose)',
          borderTop: '1px solid rgba(184,64,64,0.2)',
          flexShrink: 0,
        }}>
          If you're in immediate danger — call <strong>112</strong> or <strong>911</strong>
        </div>
      )}

      {/* Input */}
      <div style={{
        padding: '14px 16px',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-card)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder="Share what's on your mind… (Enter to send, Shift+Enter for new line)"
            rows={1}
            disabled={loading}
            className="input"
            style={{ flex: 1, minHeight: 44, maxHeight: 130 }}
          />
          <button
            onClick={send}
            disabled={!input.trim() || loading}
            className="btn btn-primary"
            style={{ padding: '10px 14px', borderRadius: 10, flexShrink: 0, height: 44 }}
          >
            {loading ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
          </button>
        </div>
        <p style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 6, textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
          Powered by Mindbridge · Not a substitute for professional care
        </p>
      </div>
    </div>
  )
}
