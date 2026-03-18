'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { DISCOVERIES, CATEGORY_COLORS, CATEGORY_LABELS } from '@/data/discoveries';
import { Discovery } from '@/types';
import ScrollReveal from '@/components/ScrollReveal';

interface Props {
  onSelectDiscovery: (d: Discovery) => void;
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  discovery: Discovery;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
}

const ALL_CATS = ['all', 'physics', 'biology', 'mathematics', 'technology', 'medicine', 'astronomy'];

export default function KnowledgeGraph({ onSelectDiscovery }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [hoveredNode, setHoveredNode] = useState<Discovery | null>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const container = containerRef.current;
    if (!container) return;

    const W = container.clientWidth;
    const H = container.clientHeight || 600;

    // Filter nodes
    const filteredDiscoveries = activeCategory === 'all'
      ? DISCOVERIES
      : DISCOVERIES.filter((d) => d.category === activeCategory);

    const nodeIds = new Set(filteredDiscoveries.map((d) => d.id));

    const nodes: Node[] = filteredDiscoveries.map((d) => ({
      id: d.id,
      discovery: d,
    }));

    const links: Link[] = [];
    for (const d of filteredDiscoveries) {
      for (const cId of d.connections) {
        if (nodeIds.has(cId) && d.id < cId) {
          links.push({ source: d.id, target: cId });
        }
      }
    }

    // SVG setup
    svg.attr('width', W).attr('height', H);

    // Defs for glow filter
    const defs = svg.append('defs');
    const filter = defs.append('filter').attr('id', 'glow');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Zoom
    const g = svg.append('g');
    svg.call(
      d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.3, 3])
        .on('zoom', (event) => {
          g.attr('transform', event.transform);
        }) as any
    );

    // Simulation
    const simulation = d3.forceSimulation<Node>(nodes)
      .force('link', d3.forceLink<Node, Link>(links).id((d) => d.id).distance(80).strength(0.3))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('collision', d3.forceCollide().radius((d) => {
        const node = d as Node;
        return node.discovery.impact * 3 + 10;
      }));

    // Links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', 'rgba(0,212,255,0.15)')
      .attr('stroke-width', 1);

    // Nodes group
    const nodeGroup = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .style('cursor', 'pointer')
      .call(
        d3.drag<SVGGElement, Node>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          }) as any
      );

    // Outer glow circle
    nodeGroup.append('circle')
      .attr('r', (d) => d.discovery.impact * 3 + 8)
      .attr('fill', (d) => CATEGORY_COLORS[d.discovery.category] || '#00D4FF')
      .attr('opacity', 0.08)
      .attr('filter', 'url(#glow)');

    // Main circle
    nodeGroup.append('circle')
      .attr('r', (d) => d.discovery.impact * 2 + 4)
      .attr('fill', (d) => CATEGORY_COLORS[d.discovery.category] || '#00D4FF')
      .attr('opacity', 0.85)
      .attr('stroke', (d) => CATEGORY_COLORS[d.discovery.category] || '#00D4FF')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.5);

    // Icon text
    nodeGroup.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', (d) => Math.min(d.discovery.impact * 1.5 + 6, 20))
      .text((d) => d.discovery.icon);

    // Label
    nodeGroup.append('text')
      .attr('text-anchor', 'middle')
      .attr('y', (d) => d.discovery.impact * 2 + 16)
      .attr('fill', 'rgba(232,234,246,0.7)')
      .attr('font-size', 10)
      .text((d) => d.discovery.name.length > 16 ? d.discovery.name.slice(0, 14) + '…' : d.discovery.name);

    // Hover + click
    nodeGroup
      .on('mouseenter', function (event, d) {
        setHoveredNode(d.discovery);
        d3.select(this).select('circle:last-of-type').attr('opacity', 1);
      })
      .on('mouseleave', function () {
        setHoveredNode(null);
        d3.selectAll('circle').attr('opacity', 0.85);
      })
      .on('click', (_, d) => {
        onSelectDiscovery(d.discovery);
      });

    // Simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d) => (d.source as Node).x ?? 0)
        .attr('y1', (d) => (d.source as Node).y ?? 0)
        .attr('x2', (d) => (d.target as Node).x ?? 0)
        .attr('y2', (d) => (d.target as Node).y ?? 0);

      nodeGroup.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [activeCategory, onSelectDiscovery]);

  return (
    <section
      id="graph"
      style={{
        width: '100vw',
        minHeight: '100vh',
        background: 'var(--cosmos-bg-2)',
        padding: '100px 0 60px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Bg glow */}
      <div
        style={{
          position: 'absolute',
          top: '40%',
          right: '-10%',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Header */}
      <ScrollReveal>
      <div style={{ textAlign: 'center', marginBottom: 40, padding: '0 24px' }}>
        <p
          style={{
            fontSize: 12,
            letterSpacing: '0.4em',
            color: 'var(--cosmos-cyan)',
            marginBottom: 12,
          }}
        >
          ГРАФ ЗНАНИЙ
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
          Связи между{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #00D4FF, #58D68D)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            открытиями
          </span>
        </h2>
        <p style={{ fontSize: 14, color: 'var(--cosmos-text-muted)', maxWidth: 480, margin: '0 auto' }}>
          Тяни узлы, зумируй колёсиком. Размер = масштаб влияния. Линии = зависимости.
        </p>
      </div>
      </ScrollReveal>

      {/* Category filter */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '0 24px',
          marginBottom: 24,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {ALL_CATS.map((cat) => {
          const color = cat === 'all' ? 'var(--cosmos-cyan)' : CATEGORY_COLORS[cat];
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '6px 16px',
                borderRadius: 20,
                fontSize: 12,
                cursor: 'none',
                transition: 'all 0.2s',
                background: active ? color + '20' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${active ? color + '60' : 'rgba(255,255,255,0.07)'}`,
                color: active ? color : 'var(--cosmos-text-muted)',
              }}
            >
              {cat === 'all' ? 'Все' : CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {/* Graph */}
      <div
        ref={containerRef}
        className="graph-container"
        style={{
          width: '100%',
          height: '65vh',
          position: 'relative',
        }}
      >
        <svg
          ref={svgRef}
          style={{
            width: '100%',
            height: '100%',
            background: 'transparent',
          }}
        />

        {/* Hovered node info */}
        {hoveredNode && (
          <div
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              maxWidth: 240,
              padding: '14px 18px',
              borderRadius: 14,
              background: 'rgba(8,13,40,0.96)',
              border: `1px solid ${CATEGORY_COLORS[hoveredNode.category]}40`,
              backdropFilter: 'blur(16px)',
              pointerEvents: 'none',
            }}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>{hoveredNode.icon}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--cosmos-text)', marginBottom: 4 }}>
              {hoveredNode.name}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono, monospace)',
                fontSize: 11,
                color: CATEGORY_COLORS[hoveredNode.category],
                marginBottom: 6,
              }}
            >
              {hoveredNode.yearLabel} · Влияние {hoveredNode.impact}/10
            </div>
            <div style={{ fontSize: 12, color: 'var(--cosmos-text-muted)', lineHeight: 1.5 }}>
              {hoveredNode.description}
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          justifyContent: 'center',
          flexWrap: 'wrap',
          padding: '0 24px',
          marginTop: 20,
        }}
      >
        {Object.entries(CATEGORY_LABELS)
          .filter(([k]) => k !== 'arts' && k !== 'philosophy')
          .map(([key, label]) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: CATEGORY_COLORS[key],
                  boxShadow: `0 0 6px ${CATEGORY_COLORS[key]}`,
                }}
              />
              <span style={{ fontSize: 12, color: 'var(--cosmos-text-muted)' }}>{label}</span>
            </div>
          ))}
      </div>
    </section>
  );
}
