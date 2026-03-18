'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  onComplete: () => void;
}

export default function SplashIntro({ onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);
  // 0 = canvas only, 1 = logo appears, 2 = subtitle+credit, 3 = exiting

  /* ── Canvas: starfield + convergence particles ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    let cx = W / 2;
    let cy = H / 2;

    const PALETTE = ['#00D4FF', '#9B59FF', '#F0C040', '#FF6B9D', '#7DF9FF'];

    // Static background stars
    const bgStars = Array.from({ length: 200 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.2,
      a: Math.random() * 0.55 + 0.1,
      twinkle: Math.random() * Math.PI * 2,
      ts: Math.random() * 0.02 + 0.005,
    }));

    // Converging particles — spawn from beyond viewport edges
    const N = 110;
    const parts = Array.from({ length: N }, (_, i) => {
      const angle = (i / N) * Math.PI * 2 + Math.random() * 0.4;
      const spread = 280 + Math.random() * Math.max(W, H) * 0.6;
      return {
        x: cx + Math.cos(angle) * spread,
        y: cy + Math.sin(angle) * spread,
        size: Math.random() * 2.2 + 0.5,
        color: PALETTE[i % PALETTE.length],
        alpha: 0,
        speed: 0.028 + Math.random() * 0.022,
        twinkle: Math.random() * Math.PI * 2,
      };
    });

    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      // Deep space background
      ctx.fillStyle = '#010408';
      ctx.fillRect(0, 0, W, H);

      // Central nebula glow (builds up over first 60 frames)
      const glowT = Math.min(frame / 55, 1);
      const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 320 * glowT + 20);
      grd.addColorStop(0, `rgba(0,212,255,${0.13 * glowT})`);
      grd.addColorStop(0.45, `rgba(155,89,255,${0.07 * glowT})`);
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      // Background stars
      for (const s of bgStars) {
        s.twinkle += s.ts;
        const a = s.a * (0.65 + 0.35 * Math.sin(s.twinkle)) * Math.min(frame / 25, 1);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.fill();
      }

      // Convergence particles
      for (const p of parts) {
        p.alpha = Math.min(p.alpha + 0.014, 0.9);
        p.twinkle += 0.025;

        const dx = cx - p.x;
        const dy = cy - p.y;
        const d = Math.hypot(dx, dy);
        if (d > 10) {
          p.x += dx * p.speed;
          p.y += dy * p.speed;
        }

        const a = p.alpha * (0.7 + 0.3 * Math.sin(p.twinkle));

        // Soft outer glow
        if (p.size > 1.3) {
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 5);
          glow.addColorStop(0, p.color + '55');
          glow.addColorStop(1, 'transparent');
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 5, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.round(a * 255).toString(16).padStart(2, '0');
        ctx.fill();
      }

      frame++;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    const onResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      cx = W / 2;
      cy = H / 2;
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  /* ── Stage timing ── */
  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 250);   // logo bursts in
    const t2 = setTimeout(() => setStage(2), 1000);  // subtitle + credit fades in
    const t3 = setTimeout(() => setStage(3), 2500);  // exit begins
    const t4 = setTimeout(onComplete, 3200);          // done
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        overflow: 'hidden',
        opacity: stage === 3 ? 0 : 1,
        transform: stage === 3 ? 'scale(1.06)' : 'scale(1)',
        transition: stage === 3 ? 'opacity 0.7s ease, transform 0.7s ease' : 'none',
        pointerEvents: stage === 3 ? 'none' : 'all',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />

      {/* ── Center content ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
        }}
      >
        {/* COSMIQ wordmark */}
        <div
          style={{
            fontFamily: 'var(--font-space, "Space Grotesk", system-ui)',
            fontSize: 'clamp(52px, 13vw, 118px)',
            fontWeight: 800,
            letterSpacing: '0.18em',
            background: 'linear-gradient(135deg, #00D4FF 0%, #9B59FF 52%, #F0C040 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            filter: stage >= 1
              ? 'drop-shadow(0 0 45px rgba(0,212,255,0.45)) drop-shadow(0 0 90px rgba(155,89,255,0.25))'
              : 'none',
            opacity: stage >= 1 ? 1 : 0,
            transform: stage >= 1 ? 'scale(1) translateY(0)' : 'scale(0.72) translateY(44px)',
            transition:
              'opacity 1s cubic-bezier(0.16,1,0.3,1), transform 1s cubic-bezier(0.16,1,0.3,1), filter 1s ease',
          }}
        >
          COSMIQ
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 'clamp(9px, 1.8vw, 12px)',
            letterSpacing: '0.55em',
            color: 'rgba(136,146,176,0.65)',
            marginTop: 20,
            textTransform: 'uppercase',
            opacity: stage >= 2 ? 1 : 0,
            transform: stage >= 2 ? 'translateY(0)' : 'translateY(12px)',
            transition: 'opacity 0.8s ease, transform 0.8s ease',
          }}
        >
          МУЗЕЙ ЧЕЛОВЕЧЕСКИХ ДОСТИЖЕНИЙ
        </div>

        {/* Expanding accent line */}
        <div
          style={{
            width: stage >= 2 ? 200 : 0,
            height: 1,
            background:
              'linear-gradient(90deg, transparent, rgba(0,212,255,0.55), rgba(155,89,255,0.55), transparent)',
            marginTop: 28,
            transition: 'width 1.1s cubic-bezier(0.16,1,0.3,1) 0.15s',
          }}
        />
      </div>

      {/* ── Bottom credit badge ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(28px, 5vh, 52px)',
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: stage >= 2 ? 1 : 0,
          transition: 'opacity 0.8s ease 0.35s',
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 22px',
            borderRadius: 30,
            background: 'rgba(0,212,255,0.055)',
            border: '1px solid rgba(0,212,255,0.18)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Pulse dot */}
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: '#00D4FF',
              boxShadow: '0 0 8px #00D4FF',
              animation: 'pulse-glow 2s ease-in-out infinite',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-space, "Space Grotesk", system-ui)',
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.25em',
              color: 'rgba(136,146,176,0.75)',
            }}
          >
            crafted by{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #00D4FF, #9B59FF)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontWeight: 800,
              }}
            >
              sdsoff
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
