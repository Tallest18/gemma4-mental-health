'use client'
import { AssessmentResult } from '@/lib/types'
import TriageBadge from './TriageBadge'
import ResourceCard from './ResourceCard'
import { CheckCircle2, MessageCircle, AlertTriangle, Quote } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface Props {
  assessment: AssessmentResult
  onStartChat: () => void
}

export default function AssessmentPanel({ assessment, onStartChat }: Props) {
  const isCrisis = assessment.triageLevel === 'crisis'

  return (
    <div className="space-y-5">
      {/* Crisis banner */}
      {isCrisis && (
        <div className="rounded-2xl p-5 anim-crisis" style={{
          background: 'var(--rose-light)',
          border: '2px solid rgba(184,64,64,0.4)',
        }}>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={20} style={{ color: 'var(--rose)' }} />
            <span className="font-bold text-base" style={{ fontFamily: 'var(--font-display)', color: 'var(--rose)' }}>
              Immediate support is available right now
            </span>
          </div>
          <p className="text-sm mb-3" style={{ color: 'var(--ink-2)' }}>Please reach out — you don't have to go through this alone:</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">📞</span>
              <span className="font-bold text-sm" style={{ color: 'var(--rose)', fontFamily: 'var(--font-mono)' }}>
                988 — Suicide & Crisis Lifeline (call or text, US)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">💬</span>
              <span className="font-bold text-sm" style={{ color: 'var(--rose)', fontFamily: 'var(--font-mono)' }}>
                Text HOME to 741741 — Crisis Text Line
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">🌍</span>
              <span className="font-bold text-sm" style={{ color: 'var(--rose)', fontFamily: 'var(--font-mono)' }}>
                findahelpline.com — International directory
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Affirmation card */}
      <div className="rounded-2xl p-5 anim-fade-up" style={{
        background: 'linear-gradient(135deg, var(--green-light) 0%, #f0f7f3 100%)',
        border: '1.5px solid rgba(61,122,90,0.2)',
      }}>
        <Quote size={18} style={{ color: 'var(--green)', marginBottom: 8, opacity: 0.7 }} />
        <p style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.15rem',
          fontStyle: 'italic',
          color: 'var(--ink)',
          lineHeight: 1.5,
        }}>
          {assessment.affirmation}
        </p>
      </div>

      {/* Triage level */}
      <div className="flex items-center justify-between">
        <TriageBadge level={assessment.triageLevel} />
        <span className="text-xs px-2 py-1 rounded-md" style={{
          fontFamily: 'var(--font-mono)',
          color: 'var(--ink-4)',
          background: 'var(--bg-warm)',
          border: '1px solid var(--border)',
        }}>
          Gemma 4 · 31B
        </span>
      </div>

      {/* Summary */}
      <div className="anim-fade-up" style={{ animationDelay: '0.1s' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--ink)', marginBottom: 8 }}>
          What I'm hearing
        </h3>
        <div className="prose text-sm" style={{ color: 'var(--ink-2)' }}>
          <ReactMarkdown>{assessment.summary}</ReactMarkdown>
        </div>
      </div>

      {/* Symptoms */}
      {assessment.symptoms?.length > 0 && (
        <div className="anim-fade-up" style={{ animationDelay: '0.15s' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--ink)', marginBottom: 10 }}>
            Patterns I noticed
          </h3>
          <div className="flex flex-wrap gap-2">
            {assessment.symptoms.map((s, i) => (
              <span key={i} className="text-xs px-3 py-1.5 rounded-full font-medium"
                style={{ background: 'var(--bg-warm)', color: 'var(--ink-2)', border: '1px solid var(--border)' }}>
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Coping strategies */}
      {assessment.copingStrategies?.length > 0 && (
        <div className="anim-fade-up" style={{ animationDelay: '0.2s' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--ink)', marginBottom: 10 }}>
            Things that can help right now
          </h3>
          <div className="space-y-2.5">
            {assessment.copingStrategies.map((strategy, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl"
                style={{ background: 'var(--green-light)', border: '1px solid rgba(61,122,90,0.15)' }}>
                <CheckCircle2 size={16} style={{ color: 'var(--green)', marginTop: 1, flexShrink: 0 }} />
                <span className="text-sm" style={{ color: 'var(--ink-2)' }}>{strategy}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resources */}
      {assessment.resources?.length > 0 && (
        <div className="anim-fade-up" style={{ animationDelay: '0.25s' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--ink)', marginBottom: 10 }}>
            Resources for you
          </h3>
          <div className="space-y-3">
            {assessment.resources.map((r, i) => <ResourceCard key={i} resource={r} index={i} />)}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="pt-2 anim-fade-up" style={{ animationDelay: '0.3s' }}>
        <button onClick={onStartChat} className="btn btn-primary w-full py-3.5 text-base">
          <MessageCircle size={18} />
          Keep talking with MindBridge
        </button>
        <p className="text-xs text-center mt-3" style={{ color: 'var(--ink-4)', lineHeight: 1.6 }}>
          {assessment.disclaimer ?? 'MindBridge provides AI-powered emotional support — not professional medical advice. In an emergency, please call 911 or your local emergency number.'}
        </p>
      </div>
    </div>
  )
}
