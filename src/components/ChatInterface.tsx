'use client'

import { useState, useRef, useEffect } from 'react'
import { Message, TriageLevel } from '@/lib/types'
import { GemmaMessage } from '@/lib/gemma'
import { Send, Loader2, Bot, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import TriageBadge from './TriageBadge'

interface ChatInterfaceProps {
  initialMessages: Message[]
  triageLevel: TriageLevel
  apiKey: string
}

export default function ChatInterface({ initialMessages, triageLevel, apiKey }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const buildHistory = (msgs: Message[]): GemmaMessage[] =>
    msgs.map((m) => ({
      role: m.role,
      content: m.content,
    }))

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationHistory: buildHistory(messages),
          userMessage: input.trim(),
          triageLevel,
          apiKey,
        }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error)

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      }

      setMessages([...newMessages, assistantMsg])
    } catch (err) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please check your API key and try again, or reach out to a crisis line if you need immediate support.",
        timestamp: new Date(),
      }
      setMessages([...newMessages, errorMsg])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center animate-breathe"
            style={{ background: 'rgba(90, 130, 90, 0.15)' }}
          >
            <Bot size={15} style={{ color: 'var(--accent-sage)' }} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              MindBridge
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Powered by Gemma 4 · 31B
            </p>
          </div>
        </div>
        <TriageBadge level={triageLevel} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 animate-fade-in-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                background: msg.role === 'assistant'
                  ? 'rgba(90, 130, 90, 0.15)'
                  : 'rgba(68, 113, 157, 0.15)',
              }}
            >
              {msg.role === 'assistant'
                ? <Bot size={13} style={{ color: 'var(--accent-sage)' }} />
                : <User size={13} style={{ color: 'var(--accent-mist)' }} />
              }
            </div>

            {/* Bubble */}
            <div
              className="max-w-[80%] px-4 py-3 rounded-2xl text-sm"
              style={{
                background: msg.role === 'assistant' ? 'var(--bg-card)' : 'rgba(68, 113, 157, 0.1)',
                border: `1px solid ${msg.role === 'assistant' ? 'var(--border)' : 'rgba(68, 113, 157, 0.2)'}`,
                color: 'var(--text-secondary)',
                borderRadius: msg.role === 'assistant' ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
              }}
            >
              <div className="prose text-sm">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
              <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex items-start gap-3">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(90, 130, 90, 0.15)' }}
            >
              <Bot size={13} style={{ color: 'var(--accent-sage)' }} />
            </div>
            <div
              className="px-4 py-3 rounded-2xl loading-shimmer"
              style={{
                width: 120,
                height: 48,
                borderRadius: '4px 16px 16px 16px',
              }}
            />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div
        className="px-4 py-3"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        {triageLevel === 'crisis' && (
          <div
            className="mb-3 p-2 rounded-lg text-xs text-center"
            style={{
              background: 'rgba(163, 48, 32, 0.08)',
              color: '#a33020',
              border: '1px solid rgba(163, 48, 32, 0.25)',
            }}
          >
            If you're in immediate danger, please call <strong>988</strong> or <strong>911</strong>
          </div>
        )}

        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share what's on your mind... (Enter to send)"
            rows={2}
            className="input-base flex-1 px-3 py-2.5 text-sm resize-none"
            style={{ maxHeight: 120 }}
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="btn-primary w-10 h-10 flex items-center justify-center flex-shrink-0 rounded-lg"
          >
            {isLoading
              ? <Loader2 size={16} className="animate-spin" />
              : <Send size={16} />
            }
          </button>
        </div>
      </div>
    </div>
  )
}
