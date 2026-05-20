'use client'
import { Resource } from '@/lib/types'
import { Phone, Globe, Smartphone, Heart, Clock } from 'lucide-react'

const type_cfg = {
  hotline:  { icon: Phone,       color: '#b84040', label: 'Hotline' },
  online:   { icon: Globe,       color: '#3a6fa8', label: 'Online' },
  app:      { icon: Smartphone,  color: '#3d7a5a', label: 'App' },
  exercise: { icon: Heart,       color: '#7a5a8a', label: 'Exercise' },
}

export default function ResourceCard({ resource, index }: { resource: Resource; index: number }) {
  const t = type_cfg[resource.type] ?? type_cfg.online
  const Icon = t.icon

  return (
    <div className="card p-4 anim-fade-up" style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${t.color}14`, border: `1.5px solid ${t.color}28` }}>
          <Icon size={17} style={{ color: t.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <span className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>{resource.name}</span>
            <span className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: `${t.color}12`, color: t.color, border: `1px solid ${t.color}22` }}>
              {t.label}
            </span>
            {resource.available247 && (
              <span className="text-xs flex items-center gap-1" style={{ color: 'var(--ink-4)' }}>
                <Clock size={10} /> 24/7
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-3)' }}>{resource.description}</p>
          <p className="text-xs mt-1.5 font-semibold" style={{ color: t.color, fontFamily: 'var(--font-mono)' }}>
            {resource.contact}
          </p>
        </div>
      </div>
    </div>
  )
}
