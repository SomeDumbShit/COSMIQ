'use client';

import { useState } from 'react';
import { DISCOVERIES, CATEGORY_COLORS, CATEGORY_LABELS } from '@/data/discoveries';
import { Discovery } from '@/types';
import ScrollReveal from '@/components/ScrollReveal';

interface Props {
  onSelectDiscovery: (d: Discovery) => void;
}

export default function ImpactSection({ onSelectDiscovery }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const top = [...DISCOVERIES]
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 10);

  const maxImpact = 10;

  return (
    <section
      id="impact"
      style={{
        width: '100vw',
        minHeight: '100vh',
        background: 'var(--cosmos-bg)',
        padding: '100px 0 100px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glow */}
      <div
        style={{
          position: 'absolute',
          bottom: '-20%',
          left: '10%',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(240,192,64,0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <ScrollReveal>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <p
            style={{
              fontSize: 12,
              letterSpacing: '0.4em',
              color: 'var(--cosmos-gold)',
              marginBottom: 12,
            }}
          >
            ТОП-10 ОТКРЫТИЙ
          </p>
          <h2
            style={{
              fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
              fontSize: 'clamp(28px, 5vw, 48px)',
              fontWeight: 700,
              color: 'var(--cosmos-text)',
              marginBottom: 16,
            }}
          >
            Что изменило мир{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #F0C040, #FF9F43)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              больше всего?
            </span>
          </h2>
          <p style={{ fontSize: 15, color: 'var(--cosmos-text-muted)', maxWidth: 480, margin: '0 auto' }}>
            Рейтинг по совокупному влиянию на цивилизацию. Кликни для подробностей.
          </p>
        </div>
        </ScrollReveal>

        {/* Rankings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {top.map((discovery, idx) => {
            const color = CATEGORY_COLORS[discovery.category] || '#00D4FF';
            const isHovered = hoveredId === discovery.id;
            const rank = idx + 1;
            const rankColor = rank === 1 ? '#F0C040' : rank === 2 ? '#C0C0C0' : rank === 3 ? '#CD7F32' : 'var(--cosmos-text-muted)';

            return (
              <button
                key={discovery.id}
                onClick={() => onSelectDiscovery(discovery)}
                onMouseEnter={() => setHoveredId(discovery.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  padding: '18px 24px',
                  borderRadius: 16,
                  background: isHovered ? 'rgba(8,13,40,0.9)' : 'rgba(8,13,40,0.5)',
                  border: `1px solid ${isHovered ? color + '50' : 'rgba(255,255,255,0.06)'}`,
                  cursor: 'none',
                  textAlign: 'left',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(12px)',
                  boxShadow: isHovered ? `0 0 30px ${color}15` : 'none',
                  transform: isHovered ? 'translateX(4px)' : 'translateX(0)',
                }}
              >
                {/* Rank */}
                <div
                  style={{
                    minWidth: 40,
                    textAlign: 'center',
                    fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
                    fontSize: rank <= 3 ? 24 : 18,
                    fontWeight: 700,
                    color: rankColor,
                    textShadow: rank <= 3 ? `0 0 12px ${rankColor}` : 'none',
                  }}
                >
                  {rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : `#${rank}`}
                </div>

                {/* Icon */}
                <div style={{ fontSize: 32, flexShrink: 0 }}>{discovery.icon}</div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 4 }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
                        fontSize: 'clamp(15px, 2vw, 18px)',
                        fontWeight: 700,
                        color: 'var(--cosmos-text)',
                      }}
                    >
                      {discovery.name}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono, monospace)',
                        fontSize: 11,
                        color: 'var(--cosmos-text-muted)',
                        flexShrink: 0,
                      }}
                    >
                      {discovery.yearLabel}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--cosmos-text-muted)', lineHeight: 1.4 }}>
                    {discovery.description}
                  </div>

                  {/* Impact bar */}
                  <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        flex: 1,
                        height: 3,
                        background: 'rgba(255,255,255,0.06)',
                        borderRadius: 4,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${(discovery.impact / maxImpact) * 100}%`,
                          background: `linear-gradient(90deg, ${color}, ${color}80)`,
                          borderRadius: 4,
                          boxShadow: `0 0 6px ${color}60`,
                        }}
                      />
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        fontFamily: 'var(--font-mono, monospace)',
                        color: color,
                        minWidth: 40,
                      }}
                    >
                      {discovery.impact}/10
                    </span>
                  </div>
                </div>

                {/* Category badge */}
                <div className="impact-badge" style={{ flexShrink: 0 }}>
                  <span
                    style={{
                      padding: '4px 12px',
                      borderRadius: 20,
                      fontSize: 11,
                      background: color + '15',
                      color,
                      border: `1px solid ${color}30`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {CATEGORY_LABELS[discovery.category]}
                  </span>
                </div>

                {/* Arrow */}
                <div
                  style={{
                    color: 'var(--cosmos-text-muted)',
                    fontSize: 16,
                    opacity: isHovered ? 1 : 0.3,
                    transition: 'all 0.2s',
                    transform: isHovered ? 'translateX(4px)' : 'translateX(0)',
                  }}
                >
                  →
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom stats */}
        <div
          className="impact-stats"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 16,
            marginTop: 60,
          }}
        >
          {[
            { value: '10', label: 'из 10', desc: 'Максимальный рейтинг влияния', color: 'var(--cosmos-gold)' },
            { value: '7', label: 'открытий', desc: 'С максимальным влиянием 10/10', color: 'var(--cosmos-cyan)' },
            { value: '4', label: 'категории', desc: 'В топ-10 по влиянию', color: 'var(--cosmos-purple)' },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                padding: '24px',
                borderRadius: 16,
                background: 'rgba(8,13,40,0.6)',
                border: '1px solid rgba(255,255,255,0.06)',
                textAlign: 'center',
                backdropFilter: 'blur(12px)',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
                  fontSize: 36,
                  fontWeight: 700,
                  color: stat.color,
                  marginBottom: 4,
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontSize: 13, color: 'var(--cosmos-text)', fontWeight: 600, marginBottom: 4 }}>
                {stat.label}
              </div>
              <div style={{ fontSize: 12, color: 'var(--cosmos-text-muted)' }}>{stat.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
