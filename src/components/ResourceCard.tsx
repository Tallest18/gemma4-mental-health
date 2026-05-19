'use client'

import { Resource } from '@/lib/types'
import { Phone, Globe, Smartphone, Heart, Clock } from 'lucide-react'

interface ResourceCardProps {
  resource: Resource
  index: number
}

const typeConfig = {
  hotline: { icon: Phone, color: '#c45830', label: 'Hotline' },
  online: { icon: Globe, color: '#44719d', label: 'Online' },
  app: { icon: Smartphone, color: '#5a825a', label: 'App' },
  exercise: { icon: Heart, color: '#7d5a82', label: 'Exercise' },
}

export default function ResourceCard({ resource, index }: ResourceCardProps) {
  const type = typeConfig[resource.type] || typeConfig.online
  const Icon = type.icon

  return (
    <div
      className="card p-4 animate-fade-in-up"
      style={{
        animationDelay: `${index * 0.1}s`,
        opacity: 0,
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${type.color}15`, border: `1px solid ${type.color}30` }}
        >
          <Icon size={16} style={{ color: type.color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4
              className="font-medium text-sm"
              style={{ fontFamily: 'var(--font-body)', color: 'var(--text-primary)' }}
            >
              {resource.name}
            </h4>
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                background: `${type.color}12`,
                color: type.color,
                border: `1px solid ${type.color}25`,
              }}
            >
              {type.label}
            </span>
            {resource.available247 && (
              <span className="text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                <Clock size={10} />
                24/7
              </span>
            )}
          </div>

          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {resource.description}
          </p>

          <p
            className="text-xs mt-1.5 font-medium"
            style={{ color: type.color, fontFamily: 'var(--font-mono)' }}
          >
            {resource.contact}
          </p>
        </div>
      </div>
    </div>
  )
}
