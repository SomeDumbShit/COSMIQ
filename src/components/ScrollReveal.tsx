'use client';

import { useEffect, useRef, ReactNode, CSSProperties } from 'react';

interface Props {
  children: ReactNode;
  delay?: number;       // ms delay before animation triggers
  className?: string;
  style?: CSSProperties;
  variant?: 'up' | 'scale';
}

export default function ScrollReveal({
  children,
  delay = 0,
  className = '',
  style,
  variant = 'up',
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const timer = setTimeout(() => {
            el.classList.add('in-view');
          }, delay);
          observer.disconnect();
          return () => clearTimeout(timer);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  const base = variant === 'scale' ? 'reveal-scale' : 'reveal';

  return (
    <div ref={ref} className={`${base} ${className}`} style={style}>
      {children}
    </div>
  );
}
