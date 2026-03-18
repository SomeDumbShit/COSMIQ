'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { DISCOVERIES, ERAS, CATEGORY_COLORS } from '@/data/discoveries';
import { Discovery } from '@/types';

interface DiscoveryNode {
  discovery: Discovery;
  eraIndex: number;
  orbitR: number;
  angle0: number;
  speed: number;
  size: number;
  x: number;
  y: number;
}

// Era layout positions as fraction of canvas width/height
// Two variants: landscape vs portrait
const LAYOUT_LANDSCAPE = [
  { xF: 0.11, yF: 0.32 }, // ancient
  { xF: 0.28, yF: 0.18 }, // medieval
  { xF: 0.47, yF: 0.30 }, // renaissance
  { xF: 0.64, yF: 0.18 }, // industrial
  { xF: 0.58, yF: 0.72 }, // modern
  { xF: 0.80, yF: 0.62 }, // digital
];

const LAYOUT_PORTRAIT = [
  { xF: 0.25, yF: 0.12 }, // ancient
  { xF: 0.75, yF: 0.22 }, // medieval
  { xF: 0.22, yF: 0.38 }, // renaissance
  { xF: 0.76, yF: 0.50 }, // industrial
  { xF: 0.25, yF: 0.68 }, // modern
  { xF: 0.75, yF: 0.80 }, // digital
];

// Deterministic hash for stable pseudo-randomness (no Math.random in render)
function hash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h) ^ s.charCodeAt(i);
  return Math.abs(h);
}

interface Props {
  onSelectDiscovery: (d: Discovery) => void;
}

export default function UniverseMap({ onSelectDiscovery }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const animRef = useRef<number>(0);
  const nodesRef = useRef<DiscoveryNode[]>([]);
  const hoveredRef = useRef<DiscoveryNode | null>(null);
  const sizeRef = useRef({ W: 0, H: 0 });
  // Background stars (built once client-side to avoid hydration issues)
  const starsRef = useRef<{ xF: number; yF: number; r: number; alpha: number; colorIdx: number }[]>([]);

  const [hoveredDiscovery, setHoveredDiscovery] = useState<Discovery | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const getLayout = (W: number, H: number) =>
    W >= H ? LAYOUT_LANDSCAPE : LAYOUT_PORTRAIT;

  const getEraPos = useCallback((eraIndex: number, W: number, H: number) => {
    const layout = getLayout(W, H);
    return { x: layout[eraIndex].xF * W, y: layout[eraIndex].yF * H };
  }, []);

  const buildNodes = useCallback((W: number, H: number) => {
    const byEra: Record<string, Discovery[]> = {};
    for (const d of DISCOVERIES) {
      if (!byEra[d.era]) byEra[d.era] = [];
      byEra[d.era].push(d);
    }

    const clusterR = Math.min(W, H) * (W >= H ? 0.085 : 0.09);

    const nodes: DiscoveryNode[] = [];
    ERAS.forEach((era, eraIndex) => {
      const discs = byEra[era.id] || [];
      discs.forEach((d, i) => {
        const h = hash(d.id);
        const rings = Math.ceil(discs.length / 6);
        const ring = Math.floor(i / 6);
        const indexInRing = i % 6;
        const countInRing = Math.min(6, discs.length - ring * 6);
        const orbitR = clusterR * (0.28 + ring * 0.32 + (h % 20) / 100);
        const angle0 = (indexInRing / countInRing) * Math.PI * 2 + (h % 628) / 100;
        const speed = (0.04 + (h % 60) / 600) * (ring % 2 === 0 ? 1 : -1);
        const size = Math.max(3, 3 + d.impact * 0.75);

        nodes.push({ discovery: d, eraIndex, orbitR, angle0, speed, size, x: 0, y: 0 });
      });
    });

    nodesRef.current = nodes;
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Build static background stars (client only)
    starsRef.current = Array.from({ length: 220 }).map(() => ({
      xF: Math.random(),
      yF: Math.random(),
      r: Math.random() * 1.3 + 0.3,
      alpha: Math.random() * 0.65 + 0.1,
      colorIdx: Math.floor(Math.random() * 4),
    }));

    const STAR_COLORS = ['rgba(255,255,255,', 'rgba(0,212,255,', 'rgba(155,89,255,', 'rgba(240,192,64,'];

    let W = 0, H = 0;

    const resize = () => {
      W = section.clientWidth;
      H = section.clientHeight;
      sizeRef.current = { W, H };
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.scale(dpr, dpr);
      buildNodes(W, H);
    };

    // ─── Draw helpers ──────────────────────────────────────────────

    const drawBackground = () => {
      const g = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H / 2, Math.max(W, H));
      g.addColorStop(0, '#0C1240');
      g.addColorStop(0.5, '#07103A');
      g.addColorStop(1, '#050A1F');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    };

    const drawStars = (t: number) => {
      for (const s of starsRef.current) {
        const tw = 0.45 + 0.55 * Math.sin(t * 0.6 + s.xF * 137 + s.yF * 97);
        const alpha = s.alpha * tw;
        ctx.beginPath();
        ctx.arc(s.xF * W, s.yF * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = STAR_COLORS[s.colorIdx] + alpha.toFixed(2) + ')';
        ctx.fill();
      }
    };

    const drawNebulae = (t: number) => {
      ERAS.forEach((era, i) => {
        const pos = getEraPos(i, W, H);
        const baseR = Math.min(W, H) * (W >= H ? 0.12 : 0.13);
        const pulse = 1 + 0.04 * Math.sin(t * 0.5 + i * 1.1);

        // Outer glow
        const g1 = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, baseR * 1.6 * pulse);
        g1.addColorStop(0, era.color + '18');
        g1.addColorStop(0.55, era.color + '07');
        g1.addColorStop(1, 'transparent');
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, baseR * 1.6 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Inner core glow
        const g2 = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, baseR * 0.45);
        g2.addColorStop(0, era.color + 'ff');
        g2.addColorStop(0.4, era.color + 'a0');
        g2.addColorStop(1, era.color + '00');
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, baseR * 0.45, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const drawFlowLines = () => {
      // Bezier curve through all eras in chronological order
      for (let i = 0; i < ERAS.length - 1; i++) {
        const a = getEraPos(i, W, H);
        const b = getEraPos(i + 1, W, H);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - 30;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.strokeStyle = 'rgba(0,212,255,0.07)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    };

    const drawConnections = () => {
      const nodes = nodesRef.current;
      for (const n of nodes) {
        for (const cid of n.discovery.connections) {
          if (n.discovery.id >= cid) continue;
          const target = nodes.find(t => t.discovery.id === cid);
          if (!target) continue;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(target.x, target.y);
          ctx.strokeStyle = 'rgba(0,212,255,0.05)';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    };

    const drawNodes = (t: number) => {
      const nodes = nodesRef.current;
      const hov = hoveredRef.current;

      for (const node of nodes) {
        const era = getEraPos(node.eraIndex, W, H);
        const angle = node.angle0 + t * node.speed;
        node.x = era.x + Math.cos(angle) * node.orbitR;
        node.y = era.y + Math.sin(angle) * node.orbitR;

        const color = CATEGORY_COLORS[node.discovery.category] || '#00D4FF';
        const isHov = hov?.discovery.id === node.discovery.id;
        const r = isHov ? node.size * 1.9 : node.size;

        // Glow halo
        const glowR = r * (isHov ? 4 : (node.discovery.impact >= 9 ? 3.5 : 2.5));
        const gg = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, glowR);
        gg.addColorStop(0, color + (isHov ? '60' : '30'));
        gg.addColorStop(1, 'transparent');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(node.x, node.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Main dot
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = isHov ? 1 : 0.88;
        ctx.fill();
        ctx.globalAlpha = 1;

        // Hover ring
        if (isHov) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, r * 2.2, 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = 0.55;
          ctx.stroke();
          ctx.globalAlpha = 1;

          // Label above
          const fs = Math.max(11, Math.min(14, W / 75));
          ctx.font = `600 ${fs}px system-ui, sans-serif`;
          ctx.textAlign = 'center';

          // Label bg
          const label = node.discovery.name;
          const lw = ctx.measureText(label).width;
          const lx = node.x - lw / 2 - 6;
          const ly = node.y - r * 2.5 - fs - 8;
          ctx.fillStyle = 'rgba(8,13,40,0.85)';
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(lx, ly, lw + 12, fs + 10, 6);
          } else {
            ctx.rect(lx, ly, lw + 12, fs + 10);
          }
          ctx.fill();

          ctx.fillStyle = '#E8EAF6';
          ctx.fillText(label, node.x, node.y - r * 2.5 - 4);
        }
      }
    };

    const drawEraLabels = () => {
      ERAS.forEach((era, i) => {
        const pos = getEraPos(i, W, H);
        const baseR = Math.min(W, H) * (W >= H ? 0.085 : 0.09);

        const fs = Math.max(9, Math.min(13, W / 85));
        ctx.font = `700 ${fs}px 'Space Grotesk', system-ui`;
        ctx.textAlign = 'center';
        ctx.fillStyle = era.color;
        ctx.globalAlpha = 0.92;
        ctx.fillText(era.name, pos.x, pos.y + baseR + fs + 8);
        ctx.globalAlpha = 1;

        const pfs = Math.max(7, Math.min(10, W / 110));
        ctx.font = `${pfs}px monospace`;
        ctx.fillStyle = 'rgba(136,146,176,0.65)';
        ctx.fillText(era.period, pos.x, pos.y + baseR + fs + 8 + pfs + 4);
      });
    };

    // ─── Main loop ─────────────────────────────────────────────────
    const render = (ts: number) => {
      const t = ts * 0.001;
      ctx.clearRect(0, 0, W, H);
      drawBackground();
      drawStars(t);
      drawNebulae(t);
      drawFlowLines();
      drawConnections();
      drawNodes(t);
      drawEraLabels();
      animRef.current = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener('resize', resize);
    animRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [getEraPos, buildNodes]);

  // ─── Interaction ───────────────────────────────────────────────

  const findNode = useCallback((cx: number, cy: number) => {
    let closest: DiscoveryNode | null = null;
    let minDist = Infinity;
    const HIT = 22;
    for (const n of nodesRef.current) {
      const d = Math.hypot(n.x - cx, n.y - cy);
      if (d < Math.max(n.size + HIT, HIT) && d < minDist) {
        closest = n;
        minDist = d;
      }
    }
    return closest;
  }, []);

  const canvasXY = useCallback((clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    const { x, y } = canvasXY(e.clientX, e.clientY);
    const node = findNode(x, y);
    hoveredRef.current = node;
    setHoveredDiscovery(node?.discovery ?? null);
    setTooltipPos({ x: e.clientX, y: e.clientY });
  }, [canvasXY, findNode]);

  const onClick = useCallback((e: React.MouseEvent) => {
    const { x, y } = canvasXY(e.clientX, e.clientY);
    const node = findNode(x, y);
    if (node) onSelectDiscovery(node.discovery);
  }, [canvasXY, findNode, onSelectDiscovery]);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    const { x, y } = canvasXY(touch.clientX, touch.clientY);
    const node = findNode(x, y);
    if (node) onSelectDiscovery(node.discovery);
  }, [canvasXY, findNode, onSelectDiscovery]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    const { x, y } = canvasXY(touch.clientX, touch.clientY);
    const node = findNode(x, y);
    hoveredRef.current = node;
    setHoveredDiscovery(node?.discovery ?? null);
    setTooltipPos({ x: touch.clientX, y: touch.clientY });
  }, [canvasXY, findNode]);

  return (
    <section
      id="universe"
      ref={sectionRef}
      style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--cosmos-bg)' }}
    >
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, cursor: hoveredDiscovery ? 'pointer' : 'default' }}
        onMouseMove={onMouseMove}
        onClick={onClick}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      />

      {/* Header */}
      <div style={{
        position: 'absolute', top: 76, left: 0, right: 0,
        textAlign: 'center', zIndex: 10, pointerEvents: 'none',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
          fontSize: 'clamp(20px, 4vw, 42px)', fontWeight: 700, color: 'var(--cosmos-text)',
          marginBottom: 6,
        }}>
          Вселенная{' '}
          <span style={{
            background: 'linear-gradient(135deg, #00D4FF, #9B59FF)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>знаний</span>
        </h2>
        <p style={{ fontSize: 'clamp(11px, 2vw, 13px)', color: 'var(--cosmos-text-muted)', letterSpacing: '0.08em' }}>
          Наведи на звезду • Нажми для деталей
        </p>
      </div>

      {/* Era legend — hidden on very small screens */}
      <div className="universe-legend" style={{
        position: 'absolute', left: 12, bottom: 20,
        display: 'flex', flexDirection: 'column', gap: 5, zIndex: 10,
      }}>
        {ERAS.map(era => (
          <div key={era.id} style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '3px 10px', borderRadius: 16,
            background: 'rgba(5,10,31,0.75)', backdropFilter: 'blur(8px)',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: era.color, boxShadow: `0 0 6px ${era.color}`, flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: 'var(--cosmos-text-muted)', whiteSpace: 'nowrap' }}>{era.name}</span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div style={{
        position: 'absolute', right: 12, bottom: 20,
        display: 'flex', flexDirection: 'column', gap: 8, zIndex: 10,
      }}>
        {[{ v: DISCOVERIES.length, l: 'Открытий' }, { v: ERAS.length, l: 'Эпох' }].map(s => (
          <div key={s.l} style={{
            textAlign: 'right', padding: '6px 12px', borderRadius: 10,
            background: 'rgba(5,10,31,0.75)', backdropFilter: 'blur(8px)',
          }}>
            <div style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: 20, fontWeight: 700, color: 'var(--cosmos-cyan)', lineHeight: 1 }}>{s.v}</div>
            <div style={{ fontSize: 10, color: 'var(--cosmos-text-muted)', marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Tooltip */}
      {hoveredDiscovery && (
        <div style={{
          position: 'fixed',
          left: Math.min(tooltipPos.x + 16, window.innerWidth - 220),
          top: Math.max(tooltipPos.y - 80, 80),
          zIndex: 200, pointerEvents: 'none',
          padding: '10px 14px', borderRadius: 12, maxWidth: 210,
          background: 'rgba(8,13,40,0.96)',
          border: `1px solid ${CATEGORY_COLORS[hoveredDiscovery.category]}40`,
          backdropFilter: 'blur(16px)',
          boxShadow: `0 0 20px ${CATEGORY_COLORS[hoveredDiscovery.category]}18`,
        }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 5 }}>
            <span style={{ fontSize: 20 }}>{hoveredDiscovery.icon}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--cosmos-text)', lineHeight: 1.3 }}>
              {hoveredDiscovery.name}
            </span>
          </div>
          <div style={{ fontSize: 11, color: CATEGORY_COLORS[hoveredDiscovery.category], fontFamily: 'monospace', marginBottom: 4 }}>
            {hoveredDiscovery.yearLabel}
          </div>
          <div style={{ fontSize: 11, color: 'var(--cosmos-text-muted)', lineHeight: 1.5 }}>
            {hoveredDiscovery.description.slice(0, 70)}...
          </div>
          <div style={{ marginTop: 6, fontSize: 10, color: 'var(--cosmos-cyan)', opacity: 0.6 }}>
            Нажми для подробностей →
          </div>
        </div>
      )}
    </section>
  );
}
