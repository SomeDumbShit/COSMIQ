'use client';

import { useState, useEffect } from 'react';

const LINKS = [
  { href: '#universe', label: 'Вселенная' },
  { href: '#timeline', label: 'Хронология' },
  { href: '#graph', label: 'Граф знаний' },
  { href: '#impact', label: 'Влияние' },
  { href: '#quiz', label: 'Квиз' },
];

export default function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);

      const sections = LINKS.map((l) => l.href.replace('#', ''));
      for (const s of sections.reverse()) {
        const el = document.getElementById(s);
        if (el && window.scrollY >= el.offsetTop - 120) {
          setActive(s);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        transition: 'all 0.4s ease',
        background: scrolled ? 'rgba(5,10,31,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(0,212,255,0.1)' : '1px solid transparent',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <a
          href="#"
          className="nav-logo"
          style={{
            fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.15em',
            background: 'linear-gradient(135deg, #00D4FF, #9B59FF)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            textDecoration: 'none',
          }}
        >
          COSMIQ
        </a>

        {/* Desktop links */}
        <div
          className="hidden md:flex"
          style={{ gap: 8, alignItems: 'center' }}
        >
          {LINKS.map((link) => {
            const isActive = active === link.href.replace('#', '');
            return (
              <a
                key={link.href}
                href={link.href}
                style={{
                  padding: '6px 16px',
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 500,
                  letterSpacing: '0.05em',
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                  color: isActive ? 'var(--cosmos-cyan)' : 'var(--cosmos-text-muted)',
                  background: isActive ? 'rgba(0,212,255,0.1)' : 'transparent',
                  border: isActive ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent',
                }}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Mobile burger */}
        <button
          className="md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--cosmos-cyan)',
            fontSize: 24,
            cursor: 'none',
            padding: 4,
          }}
          aria-label="Меню"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          style={{
            background: 'rgba(5,10,31,0.98)',
            backdropFilter: 'blur(20px)',
            borderTop: '1px solid rgba(0,212,255,0.1)',
            padding: '16px 24px',
          }}
        >
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              style={{
                display: 'block',
                padding: '12px 0',
                fontSize: 16,
                color: 'var(--cosmos-text)',
                textDecoration: 'none',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
