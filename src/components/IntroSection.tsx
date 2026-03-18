'use client';

import { useEffect, useRef, useState } from 'react';

const TEXT = 'Всё, что вас окружает —\nрезультат человеческого любопытства.';

export default function IntroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [displayText, setDisplayText] = useState('');
  const [showCta, setShowCta] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const animRef = useRef<number>(0);

  // Particle system
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    let W = window.innerWidth;
    let H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
      color: string;
      twinkle: number;
      twinkleSpeed: number;
    }

    const COLORS = ['#ffffff', '#00D4FF', '#9B59FF', '#F0C040', '#FF6B9D'];
    const particles: Particle[] = [];

    // Create star field
    for (let i = 0; i < 220; i++) {
      const color = Math.random() < 0.7 ? '#ffffff' : COLORS[Math.floor(Math.random() * COLORS.length)];
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.08,
        vy: (Math.random() - 0.5) * 0.08,
        radius: Math.random() * 1.5 + 0.3,
        alpha: Math.random() * 0.7 + 0.1,
        color,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
      });
    }

    // Big bang burst particles
    const burst: Particle[] = [];
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2;
      const speed = Math.random() * 2 + 0.5;
      burst.push({
        x: W / 2,
        y: H / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 2 + 1,
        alpha: 1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        twinkle: 0,
        twinkleSpeed: 0,
      });
    }

    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      // Background gradient
      const grad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.8);
      grad.addColorStop(0, 'rgba(12,16,50,1)');
      grad.addColorStop(1, 'rgba(5,10,31,1)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Draw stars
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.twinkle += p.twinkleSpeed;
        const twinkleAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));

        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color === '#ffffff'
          ? `rgba(255,255,255,${twinkleAlpha})`
          : p.color + Math.round(twinkleAlpha * 255).toString(16).padStart(2, '0');
        ctx.fill();

        // Glow for colored stars
        if (p.color !== '#ffffff' && p.radius > 1) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3);
          glow.addColorStop(0, p.color + '40');
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fill();
        }
      }

      // Burst particles (first 120 frames)
      if (frame < 120) {
        for (const b of burst) {
          b.x += b.vx;
          b.y += b.vy;
          b.alpha -= 0.008;
          b.vx *= 0.98;
          b.vy *= 0.98;
          if (b.alpha > 0) {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fillStyle = b.color + Math.round(b.alpha * 255).toString(16).padStart(2, '0');
            ctx.fill();
          }
        }
      }

      frame++;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    const onResize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Typewriter effect
  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      setDisplayText(TEXT.slice(0, i));
      i++;
      if (i > TEXT.length) {
        clearInterval(timer);
        setTimeout(() => setShowSubtitle(true), 400);
        setTimeout(() => setShowCta(true), 900);
      }
    }, 40);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="intro"
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, zIndex: 0 }}
      />

      {/* Central glow */}
      <div
        style={{
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 70%)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />

      {/* Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          padding: '0 24px',
          maxWidth: 800,
        }}
      >
        {/* Logo */}
        <div
          style={{
            fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
            fontSize: 'clamp(14px, 3vw, 18px)',
            fontWeight: 600,
            letterSpacing: '0.6em',
            color: 'var(--cosmos-cyan)',
            marginBottom: 24,
            opacity: 0.7,
          }}
        >
          COSMIQ
        </div>

        {/* Main quote */}
        <h1
          style={{
            fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
            fontSize: 'clamp(24px, 4vw, 52px)',
            fontWeight: 700,
            lineHeight: 1.3,
            color: 'var(--cosmos-text)',
            marginBottom: 32,
            minHeight: '2.6em',
            whiteSpace: 'pre-line',
          }}
        >
          {displayText}
          <span
            style={{
              display: 'inline-block',
              width: 2,
              height: '0.9em',
              background: 'var(--cosmos-cyan)',
              marginLeft: 4,
              verticalAlign: 'middle',
              animation: 'blink 1s step-end infinite',
              boxShadow: '0 0 8px var(--cosmos-cyan)',
            }}
          />
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 'clamp(14px, 2vw, 18px)',
            color: 'var(--cosmos-text-muted)',
            lineHeight: 1.7,
            marginBottom: 48,
            opacity: showSubtitle ? 1 : 0,
            transform: showSubtitle ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.8s ease',
          }}
        >
          Исследуй{' '}
          <span style={{ color: 'var(--cosmos-gold)' }}>5000 лет</span>{' '}
          открытий и изобретений — от колеса до искусственного интеллекта.
          <br />
          Каждое открытие — звезда во вселенной человеческих знаний.
        </p>

        {/* CTA */}
        <div
          className="intro-cta"
          style={{
            display: 'flex',
            gap: 16,
            justifyContent: 'center',
            flexWrap: 'wrap',
            opacity: showCta ? 1 : 0,
            transform: showCta ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.8s ease',
          }}
        >
          <a
            href="#universe"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '14px 32px',
              borderRadius: 40,
              background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(155,89,255,0.2))',
              border: '1px solid rgba(0,212,255,0.4)',
              color: 'var(--cosmos-cyan)',
              fontSize: 15,
              fontWeight: 600,
              textDecoration: 'none',
              letterSpacing: '0.05em',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
            }}
            onMouseEnter={(e) => {
              const t = e.currentTarget;
              t.style.background = 'linear-gradient(135deg, rgba(0,212,255,0.3), rgba(155,89,255,0.3))';
              t.style.boxShadow = '0 0 30px rgba(0,212,255,0.3)';
              t.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              const t = e.currentTarget;
              t.style.background = 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(155,89,255,0.2))';
              t.style.boxShadow = 'none';
              t.style.transform = 'translateY(0)';
            }}
          >
            🚀 Начать путешествие
          </a>
          <a
            href="#timeline"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '14px 32px',
              borderRadius: 40,
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'var(--cosmos-text-muted)',
              fontSize: 15,
              fontWeight: 500,
              textDecoration: 'none',
              letterSpacing: '0.05em',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(240,192,64,0.4)';
              e.currentTarget.style.color = 'var(--cosmos-gold)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.color = 'var(--cosmos-text-muted)';
            }}
          >
            📅 Хронология
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: 32,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          zIndex: 2,
          opacity: showCta ? 0.5 : 0,
          transition: 'opacity 1s ease 0.5s',
        }}
      >
        <span style={{ fontSize: 11, letterSpacing: '0.3em', color: 'var(--cosmos-text-muted)' }}>
          SCROLL
        </span>
        <div
          style={{
            width: 1,
            height: 40,
            background: 'linear-gradient(to bottom, var(--cosmos-cyan), transparent)',
            animation: 'float 2s ease-in-out infinite',
          }}
        />
      </div>
    </section>
  );
}
