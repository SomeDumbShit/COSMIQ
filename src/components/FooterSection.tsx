'use client';

import { useEffect, useState } from 'react';

export default function FooterSection() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <>
    <footer
      style={{
        width: '100vw',
        padding: '60px 24px 40px',
        background: 'var(--cosmos-bg)',
        borderTop: '1px solid rgba(0,212,255,0.06)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top glow line */}
      <div style={{
        position: 'absolute', top: 0, left: '15%', right: '15%', height: 1,
        background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.35), transparent)',
      }} />

      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <div className="footer-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 40,
          marginBottom: 48,
        }}>
          {/* Brand */}
          <div>
            <div style={{
              fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
              fontSize: 28, fontWeight: 700, letterSpacing: '0.15em',
              background: 'linear-gradient(135deg, #00D4FF, #9B59FF)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              marginBottom: 12,
            }}>
              COSMIQ
            </div>
            <p style={{ fontSize: 13, color: 'var(--cosmos-text-muted)', lineHeight: 1.7, maxWidth: 220 }}>
              Интерактивный музей человеческих достижений. 5000 лет науки, технологий и открытий.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <p style={{ fontSize: 11, letterSpacing: '0.3em', color: 'var(--cosmos-cyan)', marginBottom: 16 }}>
              НАВИГАЦИЯ
            </p>
            {[
              { label: 'Вселенная', href: '#universe' },
              { label: 'Хронология', href: '#timeline' },
              { label: 'Граф знаний', href: '#graph' },
              { label: 'Влияние', href: '#impact' },
              { label: 'Квиз', href: '#quiz' },
            ].map(link => (
              <a
                key={link.href}
                href={link.href}
                style={{
                  display: 'block', fontSize: 14,
                  color: 'var(--cosmos-text-muted)', textDecoration: 'none', marginBottom: 8,
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--cosmos-text)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--cosmos-text-muted)'; }}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Stack */}
          <div>
            <p style={{ fontSize: 11, letterSpacing: '0.3em', color: 'var(--cosmos-gold)', marginBottom: 16 }}>
              ТЕХНОЛОГИИ
            </p>
            {['Next.js 14', 'TypeScript', 'Three.js → Canvas 2D', 'D3.js', 'Framer Motion', 'Tailwind CSS'].map(t => (
              <div key={t} style={{
                fontSize: 12, fontFamily: 'var(--font-mono, monospace)',
                color: 'var(--cosmos-text-muted)', marginBottom: 6,
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <span style={{ color: 'var(--cosmos-gold)', opacity: 0.5 }}>›</span>
                {t}
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', marginBottom: 24 }} />

        {/* Bottom row */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', flexWrap: 'wrap', gap: 16,
        }}>
          <p style={{ fontSize: 12, color: 'var(--cosmos-text-muted)' }}>
            © 2024 COSMIQ — Музей человеческих достижений
          </p>

          {/* sdsoff credit */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 16px',
              borderRadius: 20,
              background: 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(155,89,255,0.08))',
              border: '1px solid rgba(0,212,255,0.2)',
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--cosmos-cyan)',
                boxShadow: '0 0 8px var(--cosmos-cyan)',
                animation: 'pulse-glow 2s ease-in-out infinite',
              }} />
              <span style={{
                fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
                fontSize: 12, fontWeight: 700,
                letterSpacing: '0.15em',
                background: 'linear-gradient(135deg, #00D4FF, #9B59FF)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
                Made by sdsoff
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>

    {/* ── Back to top ── */}
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{
        position: 'fixed',
        bottom: 32,
        right: 28,
        width: 44,
        height: 44,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, rgba(0,212,255,0.18), rgba(155,89,255,0.18))',
        border: '1px solid rgba(0,212,255,0.35)',
        color: 'var(--cosmos-cyan)',
        fontSize: 18,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(12px)',
        boxShadow: showTop ? '0 0 20px rgba(0,212,255,0.25)' : 'none',
        opacity: showTop ? 1 : 0,
        transform: showTop ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.85)',
        transition: 'opacity 0.4s ease, transform 0.4s ease, box-shadow 0.3s ease',
        pointerEvents: showTop ? 'all' : 'none',
        zIndex: 900,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 0 30px rgba(0,212,255,0.45)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = showTop ? '0 0 20px rgba(0,212,255,0.25)' : 'none'; }}
      aria-label="Back to top"
    >
      ↑
    </button>
    </>
  );
}
