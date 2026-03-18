'use client';

import { useEffect } from 'react';
import { Discovery } from '@/types';
import { CATEGORY_COLORS, CATEGORY_LABELS, DISCOVERIES } from '@/data/discoveries';

interface Props {
  discovery: Discovery | null;
  onClose: () => void;
  onNavigate: (id: string) => void;
}

export default function DiscoveryModal({ discovery, onClose, onNavigate }: Props) {
  useEffect(() => {
    if (!discovery) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [discovery, onClose]);

  if (!discovery) return null;

  const categoryColor = CATEGORY_COLORS[discovery.category] || '#00D4FF';
  const connectedDiscoveries = DISCOVERIES.filter((d) =>
    discovery.connections.includes(d.id)
  );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(5,10,31,0.85)',
          backdropFilter: 'blur(12px)',
        }}
      />

      {/* Modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 680,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'rgba(8,13,40,0.98)',
          border: `1px solid ${categoryColor}40`,
          borderRadius: 20,
          padding: '36px',
          boxShadow: `0 0 60px ${categoryColor}20, 0 20px 80px rgba(0,0,0,0.6)`,
          animation: 'fadeInUp 0.3s ease',
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'var(--cosmos-text-muted)',
            fontSize: 18,
            cursor: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,107,107,0.2)';
            e.currentTarget.style.color = '#FF6B6B';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            e.currentTarget.style.color = 'var(--cosmos-text-muted)';
          }}
        >
          ✕
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, marginBottom: 28 }}>
          <div
            style={{
              fontSize: 56,
              lineHeight: 1,
              filter: 'drop-shadow(0 0 12px currentColor)',
            }}
          >
            {discovery.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span
                style={{
                  padding: '3px 10px',
                  borderRadius: 20,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  background: categoryColor + '20',
                  color: categoryColor,
                  border: `1px solid ${categoryColor}40`,
                }}
              >
                {CATEGORY_LABELS[discovery.category]}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono, monospace)',
                  fontSize: 12,
                  color: 'var(--cosmos-text-muted)',
                }}
              >
                {discovery.yearLabel}
              </span>
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
                fontSize: 'clamp(22px, 4vw, 32px)',
                fontWeight: 700,
                color: 'var(--cosmos-text)',
                marginBottom: 4,
              }}
            >
              {discovery.name}
            </h2>
            {discovery.inventor && (
              <p style={{ fontSize: 14, color: 'var(--cosmos-text-muted)' }}>
                👤 {discovery.inventor}
              </p>
            )}
          </div>
        </div>

        {/* Impact meter */}
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 6,
              fontSize: 12,
              color: 'var(--cosmos-text-muted)',
              letterSpacing: '0.05em',
            }}
          >
            <span>ВЛИЯНИЕ НА ЧЕЛОВЕЧЕСТВО</span>
            <span style={{ color: categoryColor, fontWeight: 700 }}>
              {discovery.impact}/10
            </span>
          </div>
          <div
            style={{
              height: 4,
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 4,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${discovery.impact * 10}%`,
                background: `linear-gradient(90deg, ${categoryColor}, ${categoryColor}80)`,
                borderRadius: 4,
                boxShadow: `0 0 8px ${categoryColor}`,
                transition: 'width 1s ease 0.3s',
              }}
            />
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: `${categoryColor}20`, marginBottom: 24 }} />

        {/* Long description */}
        <p
          style={{
            fontSize: 16,
            lineHeight: 1.8,
            color: 'var(--cosmos-text)',
            opacity: 0.85,
            marginBottom: 24,
          }}
        >
          {discovery.longDescription}
        </p>

        {/* Quote */}
        {discovery.quote && (
          <blockquote
            style={{
              margin: '0 0 24px 0',
              padding: '16px 20px',
              borderLeft: `3px solid ${categoryColor}`,
              background: `${categoryColor}08`,
              borderRadius: '0 12px 12px 0',
            }}
          >
            <p
              style={{
                fontSize: 15,
                lineHeight: 1.7,
                color: 'var(--cosmos-text)',
                fontStyle: 'italic',
                marginBottom: 8,
              }}
            >
              "{discovery.quote}"
            </p>
            {discovery.quoteAuthor && (
              <cite
                style={{
                  fontSize: 12,
                  color: categoryColor,
                  fontStyle: 'normal',
                  letterSpacing: '0.05em',
                }}
              >
                — {discovery.quoteAuthor}
              </cite>
            )}
          </blockquote>
        )}

        {/* Fun fact */}
        {discovery.funFact && (
          <div
            style={{
              padding: '14px 18px',
              borderRadius: 12,
              background: 'rgba(240,192,64,0.06)',
              border: '1px solid rgba(240,192,64,0.2)',
              marginBottom: 28,
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
            }}
          >
            <span style={{ fontSize: 18 }}>💡</span>
            <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--cosmos-text-muted)' }}>
              <strong style={{ color: 'var(--cosmos-gold)' }}>Интересный факт: </strong>
              {discovery.funFact}
            </p>
          </div>
        )}

        {/* Connected discoveries */}
        {connectedDiscoveries.length > 0 && (
          <div>
            <p
              style={{
                fontSize: 12,
                letterSpacing: '0.15em',
                color: 'var(--cosmos-text-muted)',
                marginBottom: 12,
              }}
            >
              СВЯЗАННЫЕ ОТКРЫТИЯ
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {connectedDiscoveries.map((d) => (
                <button
                  key={d.id}
                  onClick={() => onNavigate(d.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 14px',
                    borderRadius: 20,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'var(--cosmos-text-muted)',
                    fontSize: 13,
                    cursor: 'none',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    const col = CATEGORY_COLORS[d.category];
                    e.currentTarget.style.background = col + '15';
                    e.currentTarget.style.borderColor = col + '50';
                    e.currentTarget.style.color = col;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    e.currentTarget.style.color = 'var(--cosmos-text-muted)';
                  }}
                >
                  <span>{d.icon}</span>
                  <span>{d.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
