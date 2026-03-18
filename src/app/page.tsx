'use client';

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Discovery } from '@/types';
import SplashIntro from '@/components/SplashIntro';
import LoadingScreen from '@/components/LoadingScreen';
import CustomCursor from '@/components/CustomCursor';
import ScrollProgress from '@/components/ScrollProgress';
import NavBar from '@/components/NavBar';
import IntroSection from '@/components/IntroSection';
import DiscoveryModal from '@/components/DiscoveryModal';
import TimelineSection from '@/components/TimelineSection';
import ImpactSection from '@/components/ImpactSection';
import QuizSection from '@/components/QuizSection';
import FooterSection from '@/components/FooterSection';

// Dynamic imports for heavy 3D/D3 components (no SSR)
const UniverseMap = dynamic(() => import('@/components/UniverseMap'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--cosmos-bg)',
        color: 'var(--cosmos-text-muted)',
        fontSize: 14,
        letterSpacing: '0.2em',
      }}
    >
      ЗАГРУЗКА ВСЕЛЕННОЙ...
    </div>
  ),
});

const KnowledgeGraph = dynamic(() => import('@/components/KnowledgeGraph'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: '100vw',
        height: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--cosmos-bg-2)',
        color: 'var(--cosmos-text-muted)',
        fontSize: 14,
        letterSpacing: '0.2em',
      }}
    >
      ЗАГРУЗКА ГРАФА...
    </div>
  ),
});

type AppStage = 'splash' | 'loading' | 'ready';

export default function CosmiqPage() {
  const [stage, setStage] = useState<AppStage>('splash');
  const [selectedDiscovery, setSelectedDiscovery] = useState<Discovery | null>(null);

  const handleSplashComplete = useCallback(() => {
    setStage('loading');
  }, []);

  const handleLoadComplete = useCallback(() => {
    setStage('ready');
  }, []);

  const handleSelectDiscovery = useCallback((d: Discovery) => {
    setSelectedDiscovery(d);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedDiscovery(null);
  }, []);

  const handleNavigate = useCallback((id: string) => {
    import('@/data/discoveries').then(({ DISCOVERIES }) => {
      const found = DISCOVERIES.find((d) => d.id === id);
      if (found) setSelectedDiscovery(found);
    });
  }, []);

  return (
    <>
      {/* Stage 1 — Cinematic splash */}
      {stage === 'splash' && <SplashIntro onComplete={handleSplashComplete} />}

      {/* Stage 2 — Progress loading screen */}
      {stage === 'loading' && <LoadingScreen onComplete={handleLoadComplete} />}

      {/* Custom cursor (desktop only) */}
      <CustomCursor />

      {/* Scroll progress bar (visible once ready) */}
      {stage === 'ready' && <ScrollProgress />}

      {/* Main content */}
      <div
        style={{
          opacity: stage === 'ready' ? 1 : 0,
          transition: 'opacity 0.6s ease',
          pointerEvents: stage === 'ready' ? 'all' : 'none',
        }}
      >
        <NavBar />

        <IntroSection />
        <div className="section-divider" />

        <UniverseMap onSelectDiscovery={handleSelectDiscovery} />
        <div className="section-divider" />

        <TimelineSection onSelectDiscovery={handleSelectDiscovery} />
        <div className="section-divider" />

        <KnowledgeGraph onSelectDiscovery={handleSelectDiscovery} />
        <div className="section-divider" />

        <ImpactSection onSelectDiscovery={handleSelectDiscovery} />
        <div className="section-divider" />

        <QuizSection />

        <FooterSection />
      </div>

      {/* Discovery modal (global) */}
      <DiscoveryModal
        discovery={selectedDiscovery}
        onClose={handleCloseModal}
        onNavigate={handleNavigate}
      />
    </>
  );
}
