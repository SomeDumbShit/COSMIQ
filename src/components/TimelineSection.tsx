'use client';

import { useState, useRef } from 'react';
import { DISCOVERIES, CATEGORY_COLORS, CATEGORY_LABELS, ERAS } from '@/data/discoveries';
import { Discovery, Category } from '@/types';
import ScrollReveal from '@/components/ScrollReveal';

const ALL_CATEGORIES = ['all', 'physics', 'biology', 'mathematics', 'technology', 'medicine', 'astronomy'] as const;

interface Props {
  onSelectDiscovery: (d: Discovery) => void;
}

export default function TimelineSection({ onSelectDiscovery }: Props) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeEra, setActiveEra] = useState<string>('all');
  const scrollRef = useRef<HTMLDivElement>(null);

  const filtered = DISCOVERIES
    .filter((d) => activeCategory === 'all' || d.category === activeCategory)
    .filter((d) => activeEra === 'all' || d.era === activeEra)
    .sort((a, b) => a.year - b.year);

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -400, behavior: 'smooth' });
  };
  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 400, behavior: 'smooth' });
  };

  return (
    <section
      id="timeline"
      style={{
        width: '100vw',
        minHeight: '100vh',
        background: 'var(--cosmos-bg)',
        padding: '100px 0 60px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background gradient */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          width: 800,
          height: 800,
          transform: 'translate(-50%, -30%)',
          background: 'radial-gradient(circle, rgba(155,89,255,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Header */}
      <ScrollReveal>
      <div style={{ textAlign: 'center', marginBottom: 48, padding: '0 24px' }}>
        <p
          style={{
            fontSize: 12,
            letterSpacing: '0.4em',
            color: 'var(--cosmos-purple)',
            marginBottom: 12,
          }}
        >
          ХРОНОЛОГИЯ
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
          5000 лет{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #9B59FF, #00D4FF)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            прогресса
          </span>
        </h2>
        <p style={{ fontSize: 16, color: 'var(--cosmos-text-muted)', maxWidth: 500, margin: '0 auto' }}>
          Каждая карточка — открытие, изменившее мир. Фильтруй по категории или эпохе.
        </p>
      </div>
      </ScrollReveal>

      {/* Category filters */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '0 24px',
          marginBottom: 16,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {ALL_CATEGORIES.map((cat) => {
          const isAll = cat === 'all';
          const color = isAll ? 'var(--cosmos-cyan)' : CATEGORY_COLORS[cat];
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '6px 16px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: '0.05em',
                cursor: 'none',
                transition: 'all 0.2s',
                background: active ? color + '20' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${active ? color + '60' : 'rgba(255,255,255,0.08)'}`,
                color: active ? color : 'var(--cosmos-text-muted)',
              }}
            >
              {isAll ? 'Все' : CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {/* Era filters */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '0 24px',
          marginBottom: 40,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <button
          onClick={() => setActiveEra('all')}
          style={{
            padding: '4px 14px',
            borderRadius: 20,
            fontSize: 11,
            cursor: 'none',
            transition: 'all 0.2s',
            background: activeEra === 'all' ? 'rgba(255,255,255,0.1)' : 'transparent',
            border: '1px solid rgba(255,255,255,0.1)',
            color: activeEra === 'all' ? 'var(--cosmos-text)' : 'var(--cosmos-text-muted)',
          }}
        >
          Все эпохи
        </button>
        {ERAS.map((era) => (
          <button
            key={era.id}
            onClick={() => setActiveEra(era.id)}
            style={{
              padding: '4px 14px',
              borderRadius: 20,
              fontSize: 11,
              cursor: 'none',
              transition: 'all 0.2s',
              background: activeEra === era.id ? era.color + '20' : 'transparent',
              border: `1px solid ${activeEra === era.id ? era.color + '50' : 'rgba(255,255,255,0.08)'}`,
              color: activeEra === era.id ? era.color : 'var(--cosmos-text-muted)',
            }}
          >
            {era.name}
          </button>
        ))}
      </div>

      {/* Timeline axis with scroll */}
      <div style={{ position: 'relative', marginBottom: 24 }}>
        {/* Scroll buttons */}
        <button
          onClick={scrollLeft}
          style={{
            position: 'absolute',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 20,
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'rgba(5,10,31,0.9)',
            border: '1px solid rgba(0,212,255,0.3)',
            color: 'var(--cosmos-cyan)',
            fontSize: 18,
            cursor: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(8px)',
          }}
        >
          ←
        </button>
        <button
          onClick={scrollRight}
          style={{
            position: 'absolute',
            right: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 20,
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'rgba(5,10,31,0.9)',
            border: '1px solid rgba(0,212,255,0.3)',
            color: 'var(--cosmos-cyan)',
            fontSize: 18,
            cursor: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(8px)',
          }}
        >
          →
        </button>

        {/* Scrollable container */}
        <div
          ref={scrollRef}
          className="timeline-scroll"
          style={{
            display: 'flex',
            padding: '20px 80px',
            gap: 0,
            alignItems: 'center',
            position: 'relative',
          }}
        >
          {/* Timeline line */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 80,
              right: 80,
              height: 2,
              background: 'linear-gradient(90deg, transparent, var(--cosmos-purple), var(--cosmos-cyan), transparent)',
              opacity: 0.3,
              pointerEvents: 'none',
            }}
          />

          {filtered.map((discovery, idx) => {
            const era = ERAS.find((e) => e.id === discovery.era)!;
            const catColor = CATEGORY_COLORS[discovery.category] || '#00D4FF';
            const isTop = idx % 2 === 0;

            return (
              <div
                key={discovery.id}
                style={{
                  position: 'relative',
                  minWidth: 220,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '0 12px',
                }}
              >
                {/* Card (top or bottom) */}
                <div
                  style={{
                    order: isTop ? 0 : 2,
                    marginBottom: isTop ? 16 : 0,
                    marginTop: isTop ? 0 : 16,
                  }}
                >
                  <button
                    onClick={() => onSelectDiscovery(discovery)}
                    className="timeline-card-inner"
                    style={{
                      width: 200,
                      padding: '14px',
                      borderRadius: 14,
                      background: 'rgba(8,13,40,0.9)',
                      border: `1px solid ${catColor}30`,
                      cursor: 'none',
                      textAlign: 'left',
                      transition: 'all 0.3s ease',
                      backdropFilter: 'blur(12px)',
                    }}
                    onMouseEnter={(e) => {
                      const t = e.currentTarget;
                      t.style.borderColor = catColor + '80';
                      t.style.boxShadow = `0 0 20px ${catColor}20`;
                      t.style.transform = 'translateY(-4px)';
                    }}
                    onMouseLeave={(e) => {
                      const t = e.currentTarget;
                      t.style.borderColor = catColor + '30';
                      t.style.boxShadow = 'none';
                      t.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{discovery.icon}</div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono, monospace)',
                        fontSize: 10,
                        color: era.color,
                        letterSpacing: '0.05em',
                        marginBottom: 4,
                      }}
                    >
                      {discovery.yearLabel}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: 'var(--cosmos-text)',
                        marginBottom: 4,
                        lineHeight: 1.3,
                      }}
                    >
                      {discovery.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--cosmos-text-muted)', lineHeight: 1.4 }}>
                      {discovery.description.slice(0, 60)}...
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 10, alignItems: 'center' }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: 10,
                          fontSize: 10,
                          background: catColor + '15',
                          color: catColor,
                          border: `1px solid ${catColor}30`,
                        }}
                      >
                        {CATEGORY_LABELS[discovery.category]}
                      </span>
                      <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--cosmos-text-muted)' }}>
                        {'★'.repeat(Math.round(discovery.impact / 2))}
                      </span>
                    </div>
                  </button>
                </div>

                {/* Timeline dot (middle) */}
                <div
                  style={{
                    order: 1,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: catColor,
                    boxShadow: `0 0 12px ${catColor}`,
                    flexShrink: 0,
                    zIndex: 2,
                    position: 'relative',
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Count */}
      <div style={{ textAlign: 'center', color: 'var(--cosmos-text-muted)', fontSize: 13 }}>
        Показано{' '}
        <span style={{ color: 'var(--cosmos-cyan)' }}>{filtered.length}</span>{' '}
        из {DISCOVERIES.length} открытий
      </div>
    </section>
  );
}
