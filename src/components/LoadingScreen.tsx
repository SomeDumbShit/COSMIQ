'use client';

import { useEffect, useState, useRef } from 'react';

interface Props {
  onComplete: () => void;
}

interface Particle {
  angle: number;
  dist: number;
  size: number;
  color: string;
  opacity: number;
  animDuration: number;
  animDelay: number;
  glowSize: number;
}

export default function LoadingScreen({ onComplete }: Props) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [word, setWord] = useState('ВСЕЛЕННУЮ');
  // particles generated CLIENT-SIDE ONLY to avoid hydration mismatch
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const WORDS = ['ВСЕЛЕННУЮ', 'ОТКРЫТИЯ', 'ЭПОХИ', 'СВЯЗИ', 'ИСТОРИЮ'];
    const COLORS = ['var(--cosmos-cyan)', 'var(--cosmos-gold)', 'var(--cosmos-purple)'];

    // Generate particles purely on client side
    setParticles(
      Array.from({ length: 80 }).map((_, i) => ({
        angle: (i / 80) * 360,
        dist: 20 + Math.random() * 280,
        size: Math.random() * 2 + 0.5,
        color: COLORS[i % 3],
        opacity: Math.random() * 0.6 + 0.2,
        animDuration: 1.5 + Math.random() * 2,
        animDelay: Math.random() * 2,
        glowSize: Math.random() * 6 + 2,
      }))
    );

    let p = 0;
    let wordIdx = 0;
    const wordTimer = setInterval(() => {
      wordIdx = (wordIdx + 1) % WORDS.length;
      setWord(WORDS[wordIdx]);
    }, 380);

    const progressTimer = setInterval(() => {
      p += Math.random() * 4 + 1.5;
      if (p >= 100) {
        p = 100;
        clearInterval(progressTimer);
        setTimeout(() => setDone(true), 350);
        setTimeout(() => onComplete(), 800);
      }
      setProgress(Math.round(p));
    }, 55);

    return () => {
      clearInterval(progressTimer);
      clearInterval(wordTimer);
    };
  }, [onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--cosmos-bg)',
        transition: done ? 'opacity 0.45s ease, transform 0.45s ease' : 'none',
        opacity: done ? 0 : 1,
        transform: done ? 'scale(1.04)' : 'scale(1)',
        pointerEvents: done ? 'none' : 'all',
      }}
    >
      {/* Particle ring – only rendered after client hydration */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {particles.map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: p.color,
              transform: `rotate(${p.angle}deg) translateX(${p.dist}px)`,
              opacity: p.opacity,
              boxShadow: `0 0 ${p.glowSize}px currentColor`,
              animation: `pulse-glow ${p.animDuration}s ease-in-out infinite`,
              animationDelay: `${p.animDelay}s`,
            }}
          />
        ))}
      </div>

      {/* Orb */}
      <div style={{ position: 'relative', width: 110, height: 110, marginBottom: 36 }}>
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,212,255,0.55) 0%, rgba(155,89,255,0.25) 50%, transparent 70%)',
          animation: 'nebula-pulse 2s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', inset: 14, borderRadius: '50%',
          border: '1.5px solid rgba(0,212,255,0.35)',
          animation: 'spin-slow 8s linear infinite',
        }} />
        <div style={{
          position: 'absolute', inset: 28, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(240,192,64,0.9), rgba(0,212,255,0.5))',
          boxShadow: '0 0 28px rgba(240,192,64,0.5)',
        }} />
      </div>

      {/* Title */}
      <h1 style={{
        fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
        fontSize: 'clamp(42px, 10vw, 72px)',
        fontWeight: 700,
        letterSpacing: '0.2em',
        background: 'linear-gradient(135deg, #00D4FF, #9B59FF, #F0C040)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        marginBottom: 4,
      }}>
        COSMIQ
      </h1>
      <p style={{
        fontSize: 11,
        letterSpacing: '0.4em',
        color: 'var(--cosmos-text-muted)',
        marginBottom: 32,
      }}>
        МУЗЕЙ ЧЕЛОВЕЧЕСКИХ ДОСТИЖЕНИЙ
      </p>

      {/* Status word */}
      <p style={{
        fontSize: 12,
        letterSpacing: '0.3em',
        color: 'var(--cosmos-cyan)',
        marginBottom: 28,
        fontFamily: 'var(--font-mono, monospace)',
        opacity: 0.7,
        height: 18,
      }}>
        ЗАГРУЗКА {word}...
      </p>

      {/* Progress */}
      <div style={{ width: 260, height: 2, background: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${progress}%`,
          background: 'linear-gradient(90deg, var(--cosmos-cyan), var(--cosmos-purple))',
          borderRadius: 4,
          boxShadow: '0 0 8px var(--cosmos-cyan)',
          transition: 'width 0.06s linear',
        }} />
      </div>
      <p style={{
        marginTop: 10, fontSize: 11,
        fontFamily: 'var(--font-mono, monospace)',
        color: 'var(--cosmos-text-muted)',
        letterSpacing: '0.1em',
      }}>
        {progress}%
      </p>
    </div>
  );
}
