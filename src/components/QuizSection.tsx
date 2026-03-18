'use client';

import { useState, useEffect, useCallback } from 'react';
import { DISCOVERIES, CATEGORY_COLORS } from '@/data/discoveries';
import { Discovery } from '@/types';

interface Question {
  a: Discovery;
  b: Discovery;
  correctAnswer: 'a' | 'b'; // which was earlier
}

function generateQuestions(count = 8): Question[] {
  const pool = DISCOVERIES.filter((d) => d.year !== undefined);
  const questions: Question[] = [];
  for (let i = 0; i < count; i++) {
    let a: Discovery, b: Discovery;
    do {
      a = pool[Math.floor(Math.random() * pool.length)];
      b = pool[Math.floor(Math.random() * pool.length)];
    } while (a.id === b.id || Math.abs(a.year - b.year) < 50);
    questions.push({
      a,
      b,
      correctAnswer: a.year < b.year ? 'a' : 'b',
    });
  }
  return questions;
}

type QuizState = 'idle' | 'playing' | 'answered' | 'done';

export default function QuizSection() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [state, setState] = useState<QuizState>('idle');
  const [selected, setSelected] = useState<'a' | 'b' | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [flashClass, setFlashClass] = useState('');

  const startQuiz = useCallback(() => {
    setQuestions(generateQuestions(8));
    setCurrent(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setSelected(null);
    setTimeLeft(15);
    setState('playing');
  }, []);

  // Timer
  useEffect(() => {
    if (state !== 'playing') return;
    if (timeLeft <= 0) {
      handleAnswer(null);
      return;
    }
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, state]);

  const handleAnswer = useCallback(
    (choice: 'a' | 'b' | null) => {
      if (state !== 'playing') return;
      const q = questions[current];
      const correct = choice === q.correctAnswer;

      setSelected(choice);
      setState('answered');

      if (correct) {
        setScore((s) => s + 1);
        setStreak((s) => {
          const next = s + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
        setFlashClass('flash-correct');
      } else {
        setStreak(0);
        setFlashClass('flash-wrong');
      }

      setTimeout(() => {
        setFlashClass('');
        if (current + 1 >= questions.length) {
          setState('done');
        } else {
          setCurrent((c) => c + 1);
          setSelected(null);
          setTimeLeft(15);
          setState('playing');
        }
      }, 1800);
    },
    [state, questions, current]
  );

  const q = questions[current];
  const progress = questions.length > 0 ? ((current) / questions.length) * 100 : 0;

  // Idle screen
  if (state === 'idle' || (state === 'done' && questions.length === 0)) {
    return (
      <section
        id="quiz"
        style={{
          width: '100vw',
          minHeight: '80vh',
          background: 'var(--cosmos-bg-2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 24px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: 560 }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>🧠</div>
          <p style={{ fontSize: 12, letterSpacing: '0.4em', color: 'var(--cosmos-rose)', marginBottom: 12 }}>
            ПРОВЕРЬ СЕБЯ
          </p>
          <h2
            style={{
              fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
              fontSize: 'clamp(28px, 5vw, 46px)',
              fontWeight: 700,
              color: 'var(--cosmos-text)',
              marginBottom: 16,
            }}
          >
            Что было изобретено{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #FF6B9D, #9B59FF)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              раньше?
            </span>
          </h2>
          <p style={{ fontSize: 15, color: 'var(--cosmos-text-muted)', marginBottom: 40, lineHeight: 1.7 }}>
            8 вопросов · 15 секунд на каждый · Выбери, какое открытие появилось раньше в истории
          </p>
          <button
            onClick={startQuiz}
            style={{
              padding: '16px 48px',
              borderRadius: 40,
              background: 'linear-gradient(135deg, rgba(255,107,157,0.2), rgba(155,89,255,0.2))',
              border: '1px solid rgba(255,107,157,0.4)',
              color: 'var(--cosmos-rose)',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'none',
              letterSpacing: '0.05em',
              transition: 'all 0.3s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 0 30px rgba(255,107,157,0.3)';
              e.currentTarget.style.transform = 'scale(1.03)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            Начать квиз →
          </button>
        </div>
      </section>
    );
  }

  // Done screen
  if (state === 'done') {
    const pct = Math.round((score / questions.length) * 100);
    const grade =
      pct >= 90 ? '🏆 Гений!' :
      pct >= 70 ? '🌟 Отлично!' :
      pct >= 50 ? '👍 Неплохо!' :
      '📚 Учи историю!';

    return (
      <section
        id="quiz"
        style={{
          width: '100vw',
          minHeight: '80vh',
          background: 'var(--cosmos-bg-2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 24px',
        }}
      >
        <div
          style={{
            textAlign: 'center',
            maxWidth: 480,
            padding: '40px',
            borderRadius: 24,
            background: 'rgba(8,13,40,0.9)',
            border: '1px solid rgba(0,212,255,0.2)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div style={{ fontSize: 64, marginBottom: 20 }}>{pct >= 70 ? '🎉' : '📖'}</div>
          <h3
            style={{
              fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
              fontSize: 28,
              fontWeight: 700,
              color: 'var(--cosmos-text)',
              marginBottom: 8,
            }}
          >
            {grade}
          </h3>

          <div
            style={{
              display: 'flex',
              gap: 20,
              justifyContent: 'center',
              margin: '24px 0',
            }}
          >
            {[
              { label: 'Правильно', value: score, color: '#58D68D' },
              { label: 'Из', value: questions.length, color: 'var(--cosmos-cyan)' },
              { label: 'Серия', value: bestStreak, color: 'var(--cosmos-gold)' },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
                    fontSize: 36,
                    fontWeight: 700,
                    color: s.color,
                  }}
                >
                  {s.value}
                </div>
                <div style={{ fontSize: 12, color: 'var(--cosmos-text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Score bar */}
          <div
            style={{
              height: 6,
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 6,
              overflow: 'hidden',
              marginBottom: 32,
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${pct}%`,
                background: `linear-gradient(90deg, ${pct >= 70 ? '#58D68D' : '#FF6B6B'}, var(--cosmos-cyan))`,
                borderRadius: 6,
                transition: 'width 1s ease',
              }}
            />
          </div>

          <button
            onClick={startQuiz}
            style={{
              padding: '14px 36px',
              borderRadius: 40,
              background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(155,89,255,0.2))',
              border: '1px solid rgba(0,212,255,0.4)',
              color: 'var(--cosmos-cyan)',
              fontSize: 15,
              fontWeight: 600,
              cursor: 'none',
              transition: 'all 0.3s',
            }}
          >
            Играть снова
          </button>
        </div>
      </section>
    );
  }

  if (!q) return null;

  return (
    <section
      id="quiz"
      className={flashClass}
      style={{
        width: '100vw',
        minHeight: '80vh',
        background: 'var(--cosmos-bg-2)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 24px',
        position: 'relative',
        transition: 'background 0.3s',
      }}
    >
      <div style={{ width: '100%', maxWidth: 640 }}>
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          {/* Progress */}
          <div style={{ flex: 1 }}>
            <div
              style={{
                height: 3,
                background: 'rgba(255,255,255,0.08)',
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, var(--cosmos-rose), var(--cosmos-purple))',
                  borderRadius: 4,
                  transition: 'width 0.3s',
                }}
              />
            </div>
          </div>
          <span style={{ fontSize: 13, color: 'var(--cosmos-text-muted)', whiteSpace: 'nowrap' }}>
            {current + 1} / {questions.length}
          </span>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 32, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <div
              style={{
                padding: '4px 12px',
                borderRadius: 20,
                background: 'rgba(88,214,141,0.1)',
                border: '1px solid rgba(88,214,141,0.3)',
                fontSize: 13,
                color: '#58D68D',
              }}
            >
              ✓ {score}
            </div>
            {streak > 1 && (
              <div
                style={{
                  padding: '4px 12px',
                  borderRadius: 20,
                  background: 'rgba(240,192,64,0.1)',
                  border: '1px solid rgba(240,192,64,0.3)',
                  fontSize: 13,
                  color: 'var(--cosmos-gold)',
                }}
              >
                🔥 {streak}
              </div>
            )}
          </div>

          {/* Timer */}
          <div
            style={{
              padding: '4px 16px',
              borderRadius: 20,
              background: timeLeft <= 5 ? 'rgba(255,107,107,0.15)' : 'rgba(255,255,255,0.06)',
              border: `1px solid ${timeLeft <= 5 ? 'rgba(255,107,107,0.4)' : 'rgba(255,255,255,0.1)'}`,
              fontSize: 14,
              fontFamily: 'var(--font-mono, monospace)',
              fontWeight: 700,
              color: timeLeft <= 5 ? '#FF6B6B' : 'var(--cosmos-text-muted)',
              transition: 'all 0.3s',
            }}
          >
            {timeLeft}s
          </div>
        </div>

        {/* Question */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <p
            style={{
              fontSize: 12,
              letterSpacing: '0.3em',
              color: 'var(--cosmos-text-muted)',
              marginBottom: 8,
            }}
          >
            ВОПРОС {current + 1}
          </p>
          <h3
            style={{
              fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
              fontSize: 'clamp(18px, 3vw, 26px)',
              fontWeight: 700,
              color: 'var(--cosmos-text)',
            }}
          >
            Что было изобретено <span style={{ color: 'var(--cosmos-rose)' }}>раньше</span>?
          </h3>
        </div>

        {/* Choice cards */}
        <div className="quiz-choices" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {(['a', 'b'] as const).map((choice) => {
            const disc = choice === 'a' ? q.a : q.b;
            const color = CATEGORY_COLORS[disc.category] || '#00D4FF';
            const isSelected = selected === choice;
            const isCorrect = state === 'answered' && q.correctAnswer === choice;
            const isWrong = state === 'answered' && selected === choice && !isCorrect;

            let borderColor = 'rgba(255,255,255,0.08)';
            let bg = 'rgba(8,13,40,0.7)';
            if (state === 'answered') {
              if (isCorrect) {
                borderColor = 'rgba(88,214,141,0.6)';
                bg = 'rgba(88,214,141,0.1)';
              } else if (isWrong) {
                borderColor = 'rgba(255,107,107,0.6)';
                bg = 'rgba(255,107,107,0.1)';
              }
            }

            return (
              <button
                key={choice}
                onClick={() => handleAnswer(choice)}
                disabled={state !== 'playing'}
                style={{
                  padding: '24px 20px',
                  borderRadius: 20,
                  background: bg,
                  border: `2px solid ${borderColor}`,
                  cursor: state === 'playing' ? 'none' : 'default',
                  textAlign: 'center',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(12px)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  if (state !== 'playing') return;
                  e.currentTarget.style.borderColor = color + '60';
                  e.currentTarget.style.background = 'rgba(8,13,40,0.9)';
                  e.currentTarget.style.transform = 'scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  if (state !== 'playing') return;
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.background = 'rgba(8,13,40,0.7)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                {/* Answer indicator */}
                {state === 'answered' && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      fontSize: 18,
                    }}
                  >
                    {isCorrect ? '✓' : isWrong ? '✗' : ''}
                  </div>
                )}

                <div style={{ fontSize: 40, marginBottom: 12 }}>{disc.icon}</div>
                <div
                  style={{
                    fontFamily: 'var(--font-space, Space Grotesk, system-ui)',
                    fontSize: 16,
                    fontWeight: 700,
                    color: 'var(--cosmos-text)',
                    marginBottom: 6,
                  }}
                >
                  {disc.name}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--cosmos-text-muted)',
                    lineHeight: 1.4,
                    marginBottom: state === 'answered' ? 8 : 0,
                  }}
                >
                  {disc.description.slice(0, 55)}...
                </div>

                {/* Reveal year after answer */}
                {state === 'answered' && (
                  <div
                    style={{
                      fontFamily: 'var(--font-mono, monospace)',
                      fontSize: 13,
                      color: isCorrect ? '#58D68D' : isWrong ? '#FF6B6B' : 'var(--cosmos-text-muted)',
                      fontWeight: 700,
                      marginTop: 8,
                    }}
                  >
                    {disc.yearLabel}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Skip */}
        {state === 'playing' && (
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <button
              onClick={() => handleAnswer(null)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--cosmos-text-muted)',
                fontSize: 13,
                cursor: 'none',
                opacity: 0.5,
                letterSpacing: '0.05em',
              }}
            >
              Пропустить →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
