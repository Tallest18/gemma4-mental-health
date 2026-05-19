'use client'

import { AssessmentResult } from '@/lib/types'
import TriageBadge from './TriageBadge'
import ResourceCard from './ResourceCard'
import { CheckCircle, MessageCircle, AlertTriangle, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface AssessmentPanelProps {
  assessment: AssessmentResult
  onStartChat: () => void
}

export default function AssessmentPanel({ assessment, onStartChat }: AssessmentPanelProps) {
  const isCrisis = assessment.triageLevel === 'crisis'

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Crisis Alert */}
      {isCrisis && (
        <div
          className="p-4 rounded-xl animate-urgent"
          style={{
            background: 'rgba(163, 48, 32, 0.08)',
            border: '2px solid rgba(163, 48, 32, 0.4)',
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={18} style={{ color: '#a33020' }} />
            <span className="font-semibold text-sm" style={{ color: '#a33020' }}>
              Immediate Support Available
            </span>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            If you're in crisis right now, please reach out immediately:
          </p>
          <div className="mt-2 space-y-1">
            <p className="font-mono text-sm font-bold" style={{ color: '#a33020' }}>
              📞 988 Suicide & Crisis Lifeline — Call or text 988
            </p>
            <p className="font-mono text-sm font-bold" style={{ color: '#a33020' }}>
              💬 Crisis Text Line — Text HOME to 741741
            </p>
          </div>
        </div>
      )}

      {/* Triage Level */}
      <div className="flex items-center justify-between">
        <TriageBadge level={assessment.triageLevel} />
        <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          Gemma 4 · 31B
        </span>
      </div>

      {/* Affirmation */}
      <div
        className="p-4 rounded-xl"
        style={{
          background: 'rgba(90, 130, 90, 0.07)',
          border: '1px solid rgba(90, 130, 90, 0.2)',
        }}
      >
        <div className="flex items-start gap-2">
          <Sparkles size={16} style={{ color: 'var(--accent-sage)', marginTop: 2, flexShrink: 0 }} />
          <p
            className="text-sm italic"
            style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)' }}
          >
            "{assessment.affirmation}"
          </p>
        </div>
      </div>

      {/* Summary */}
      <div>
        <h3
          className="text-lg mb-2"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
        >
          What I'm hearing
        </h3>
        <div className="prose text-sm" style={{ color: 'var(--text-secondary)' }}>
          <ReactMarkdown>{assessment.summary}</ReactMarkdown>
        </div>
      </div>

      {/* Symptoms Identified */}
      {assessment.symptoms?.length > 0 && (
        <div>
          <h3
            className="text-lg mb-3"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
          >
            Patterns identified
          </h3>
          <div className="flex flex-wrap gap-2">
            {assessment.symptoms.map((symptom, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1.5 rounded-full"
                style={{
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                {symptom}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Coping Strategies */}
      {assessment.copingStrategies?.length > 0 && (
        <div>
          <h3
            className="text-lg mb-3"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
          >
            Grounding strategies
          </h3>
          <ul className="space-y-2">
            {assessment.copingStrategies.map((strategy, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle
                  size={16}
                  style={{ color: 'var(--accent-sage)', marginTop: 2, flexShrink: 0 }}
                />
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {strategy}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Resources */}
      {assessment.resources?.length > 0 && (
        <div>
          <h3
            className="text-lg mb-3"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
          >
            Recommended resources
          </h3>
          <div className="space-y-3">
            {assessment.resources.map((resource, i) => (
              <ResourceCard key={i} resource={resource} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* Continue to Chat */}
      <button
        onClick={onStartChat}
        className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
      >
        <MessageCircle size={16} />
        Continue talking with MindBridge
      </button>

      {/* Disclaimer */}
      <p
        className="text-xs text-center leading-relaxed"
        style={{ color: 'var(--text-muted)' }}
      >
        {assessment.disclamer || 'MindBridge provides AI support, not professional medical advice. For emergencies, call 911 or your local emergency number.'}
      </p>
    </div>
  )
}
