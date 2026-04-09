/**
 * Onboarding — 7-screen flow matching the Figma designs
 *
 * Screen 1: Welcome  (full-bleed photo + Sign In / Sign Up)
 * Screen 2: Interests (2-col grid tiles, multi-select)
 * Screen 3: Age picker (3-col drum scroller)
 * Screen 4: Socialize frequency (single-select list)
 * Screen 5: Identity keywords (single-select list)
 * Screen 6: "Configuring your profile" (animated bubbles)
 * Screen 7: "Hidden gems" checklist + green slider CTA
 */

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'motion/react';
import { useNavigate } from 'react-router';

// ─── Progress bar (screens 2-5) ────────────────────────────────────────────────
function ProgressBar({ step, total, onSkip, onBack }: {
  step: number; total: number; onSkip: () => void; onBack: () => void;
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '0 20px',
      paddingTop: 'max(env(safe-area-inset-top, 0px), 54px)',
      marginBottom: 12,
    }}>
      {/* Back chevron */}
      <motion.button
        onClick={onBack}
        whileTap={{ scale: 0.85 }}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          padding: '4px 4px 4px 0', flexShrink: 0,
          display: 'flex', alignItems: 'center',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M13 4l-6 6 6 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.button>

      {/* Bar */}
      <div style={{ flex: 1, height: 3, background: 'rgba(255,255,255,0.12)', borderRadius: 2, overflow: 'hidden' }}>
        <motion.div
          animate={{ width: `${(step / total) * 100}%` }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          style={{ height: '100%', background: '#c0392b', borderRadius: 2 }}
        />
      </div>

      {/* Skip */}
      <button
        onClick={onSkip}
        style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0',
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 14, fontWeight: 700, color: 'white',
          letterSpacing: '0.01em', flexShrink: 0,
        }}
      >
        SKIP
      </button>
    </div>
  );
}

// ─── Continue button ───────────────────────────────────────────────────────────
function ContinueButton({ onClick, label = 'Continue' }: { onClick: () => void; label?: string }) {
  return (
    <div style={{
      padding: '20px 20px',
      paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 32px)',
    }}>
      <motion.button
        onClick={onClick}
        whileTap={{ scale: 0.97 }}
        style={{
          width: '100%', padding: '17px 0',
          borderRadius: 999, cursor: 'pointer',
          border: 'none', outline: 'none',
          background: '#1a1a1a',
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 16, fontWeight: 700, color: 'white',
          letterSpacing: '-0.01em',
        }}
      >
        {label}
      </motion.button>
    </div>
  );
}

// ─── Screen 1: Welcome ─────────────────────────────────────────────────────────
function WelcomeScreen({ onNext }: { onNext: () => void }) {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', flexDirection: 'column',
      background: '#000',
    }}>
      {/* Full-bleed real photo */}
      <div style={{
        flex: 1,
        backgroundImage: `url('/onboarding-bg.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Dark gradient fade top→bottom */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 30%, rgba(0,0,0,0.72) 72%, #000 100%)',
          pointerEvents: 'none',
        }} />

        {/* Logo top-left: SVG mark + SVG wordmark */}
        <div style={{
          position: 'absolute',
          top: 'max(env(safe-area-inset-top, 0px), 54px)',
          left: 20,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <img src="/specuflux-logo.svg" alt="" style={{ width: 36, height: 32, objectFit: 'contain' }} />
          <img src="/specufluxtype.svg" alt="SpecuFlux" style={{ height: 22, objectFit: 'contain' }} />
        </div>
      </div>

      {/* Bottom actions */}
      <div style={{
        background: '#000',
        padding: '24px 20px',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 36px)',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        {/* Slogan — single line, centered, auto-sizes to screen */}
        <p style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 'clamp(26px, 9vw, 40px)',
          fontWeight: 700,
          color: 'white',
          letterSpacing: '-0.02em',
          lineHeight: 1,
          marginBottom: 80,
          textAlign: 'center',
          whiteSpace: 'nowrap',
        }}>
          Return to Wondering
        </p>

        <motion.button
          onClick={onNext}
          whileTap={{ scale: 0.97 }}
          style={{
            width: '100%', padding: '17px 0',
            borderRadius: 999, cursor: 'pointer',
            border: 'none', outline: 'none',
            background: '#c0392b',
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 16, fontWeight: 700, color: 'white',
          }}
        >
          Sign in
        </motion.button>

        <motion.button
          onClick={onNext}
          whileTap={{ scale: 0.97 }}
          style={{
            width: '100%', padding: '17px 0',
            borderRadius: 999, cursor: 'pointer',
            border: 'none', outline: 'none',
            background: '#f5f0eb',
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 16, fontWeight: 700, color: '#1a1a1a',
          }}
        >
          Sign Up
        </motion.button>

        <div style={{ textAlign: 'center', marginTop: 4 }}>
          <p style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 12, color: 'rgba(255,255,255,0.45)',
            marginBottom: 16,
          }}>
            Other Sign In Methods
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 28 }}>
            {/* Apple */}
            <motion.button whileTap={{ scale: 0.9 }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.4c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4zm-3.1-17.52c.06 2.07-1.8 3.76-3.75 3.62-.25-1.93 1.77-3.76 3.75-3.62z"/>
              </svg>
            </motion.button>
            {/* Google */}
            <motion.button whileTap={{ scale: 0.9 }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            </motion.button>
            {/* Facebook */}
            <motion.button whileTap={{ scale: 0.9 }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#1877F2">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Screen 2: What are you into? ─────────────────────────────────────────────
const INTERESTS = [
  { id: 'art', label: 'Art', emoji: '🎨' },
  { id: 'design', label: 'Design', emoji: '✏️' },
  { id: 'music', label: 'Music', emoji: '🎵' },
  { id: 'tech', label: 'Tech', emoji: '💻' },
  { id: 'fashion', label: 'Fashion', emoji: '👗' },
  { id: 'film', label: 'Film', emoji: '🎬' },
  { id: 'photo', label: 'Photography', emoji: '📸' },
  { id: 'arch', label: 'Architecture', emoji: '🏛️' },
  { id: 'food', label: 'Food', emoji: '🍜' },
  { id: 'sport', label: 'Sport', emoji: '⚡' },
  { id: 'gaming', label: 'Gaming', emoji: '🎮' },
  { id: 'travel', label: 'Travel', emoji: '✈️' },
  { id: 'wellness', label: 'Wellness', emoji: '🌿' },
];

function InterestsScreen({ onNext, onSkip, onBack, selectedInterests, onChangeInterests }: {
  onNext: () => void; onSkip: () => void; onBack: () => void;
  selectedInterests: string[];
  onChangeInterests: (ids: string[]) => void;
}) {
  const toggle = (id: string) => {
    const next = selectedInterests.includes(id)
      ? selectedInterests.filter((x) => x !== id)
      : [...selectedInterests, id];
    onChangeInterests(next);
    try { navigator.vibrate?.(8); } catch (_) { }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#0a0a0a',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      <ProgressBar step={1} total={6} onSkip={onSkip} onBack={onBack} />

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px', scrollbarWidth: 'none' }}>
        <h1 style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 32, fontWeight: 700, color: 'white',
          lineHeight: 1.15, letterSpacing: '-0.02em',
          marginBottom: 8, marginTop: 12,
        }}>
          What kind of things are you into?
        </h1>
        <p style={{
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 14, color: 'rgba(255,255,255,0.45)',
          marginBottom: 24,
        }}>
          Pick some things that you like to do.
        </p>

        {/* 2-column grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10, paddingBottom: 24,
        }}>
          {INTERESTS.map((item, i) => {
            const isSel = selectedInterests.includes(item.id);
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, type: 'spring', stiffness: 380, damping: 32 }}
                onClick={() => toggle(item.id)}
                whileTap={{ scale: 0.96 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '14px 14px',
                  borderRadius: 14,
                  background: isSel ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isSel ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.1)'}`,
                  cursor: 'pointer', outline: 'none',
                  transition: 'background 0.15s, border-color 0.15s',
                }}
              >
                {/* Icon swatch */}
                <div style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  background: 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16,
                }}>
                  {item.emoji}
                </div>
                <span style={{
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)',
                  textAlign: 'left',
                }}>
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <ContinueButton onClick={onNext} />
    </div>
  );
}

// ─── Screen 3: Age / Date Picker ──────────────────────────────────────────────
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const YEARS = Array.from({ length: 80 }, (_, i) => String(2006 - i));

const ITEM_H = 48;

function DrumRoll({ items, initial }: { items: string[]; initial: number }) {
  const [selected, setSelected] = useState(initial);
  const ref = useRef<HTMLDivElement>(null);

  const scrollTo = (idx: number) => {
    setSelected(idx);
    ref.current?.scrollTo({ top: idx * ITEM_H, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const idx = Math.round(el.scrollTop / ITEM_H);
      setSelected(Math.min(Math.max(idx, 0), items.length - 1));
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    el.scrollTop = initial * ITEM_H;
    return () => el.removeEventListener('scroll', onScroll);
  }, [initial, items.length]);

  return (
    <div style={{ position: 'relative', height: ITEM_H * 5, overflow: 'hidden' }}>
      {/* Selection highlight */}
      <div style={{
        position: 'absolute', top: '50%', left: 0, right: 0,
        transform: 'translateY(-50%)',
        height: ITEM_H,
        pointerEvents: 'none',
        zIndex: 2,
      }} />

      {/* Scroll container */}
      <div
        ref={ref}
        style={{
          height: '100%', overflowY: 'scroll',
          scrollbarWidth: 'none',
          scrollSnapType: 'y mandatory',
        }}
      >
        {/* Padding top/bottom so first/last item can center */}
        <div style={{ height: ITEM_H * 2 }} />
        {items.map((item, i) => {
          const dist = Math.abs(i - selected);
          const isSelected = i === selected;
          return (
            <div
              key={item}
              onClick={() => scrollTo(i)}
              style={{
                height: ITEM_H,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                scrollSnapAlign: 'center',
                flexDirection: 'column',
                cursor: 'pointer',
              }}
            >
              <span style={{
                fontFamily: isSelected ? 'Cormorant Garamond, serif' : 'Rethink Sans, sans-serif',
                fontSize: isSelected ? 20 : dist === 1 ? 15 : 12,
                fontWeight: isSelected ? 700 : 400,
                color: isSelected ? 'white' : dist === 1 ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.16)',
                transition: 'all 0.15s ease',
                userSelect: 'none',
                lineHeight: 1.3,
                textDecorationLine: isSelected ? 'underline' : 'none',
                textDecorationStyle: isSelected ? 'wavy' : undefined,
                textDecorationColor: isSelected ? 'rgba(255,255,255,0.55)' : undefined,
                textUnderlineOffset: isSelected ? '7px' : undefined,
              }}>
                {item}
              </span>
            </div>
          );
        })}
        <div style={{ height: ITEM_H * 2 }} />
      </div>

      {/* Fade top/bottom */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: ITEM_H * 2,
        background: 'linear-gradient(180deg, #0a0a0a 10%, transparent)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: ITEM_H * 2,
        background: 'linear-gradient(0deg, #0a0a0a 10%, transparent)',
        pointerEvents: 'none',
      }} />
    </div>
  );
}

function AgeScreen({ onNext, onSkip, onBack }: { onNext: () => void; onSkip: () => void; onBack: () => void }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#0a0a0a',
      display: 'flex', flexDirection: 'column',
    }}>
      <ProgressBar step={2} total={6} onSkip={onSkip} onBack={onBack} />

      <div style={{ flex: 1, padding: '12px 24px 0', overflow: 'hidden' }}>
        <h1 style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 34, fontWeight: 700, color: 'white',
          lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 8,
        }}>
          How ancient are you?
        </h1>
        <p style={{
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 14, color: 'rgba(255,255,255,0.4)',
          marginBottom: 32,
        }}>
          Please select your real age.
        </p>

        {/* Column labels */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
          textAlign: 'center', marginBottom: 8,
        }}>
          {['Month', 'Day', 'Year'].map((label) => (
            <span key={label} style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 14, fontStyle: 'italic',
              color: 'rgba(255,255,255,0.45)',
            }}>
              {label}
            </span>
          ))}
        </div>

        {/* Drum rolls */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4 }}>
          <DrumRoll items={MONTHS} initial={3} />
          <DrumRoll items={DAYS} initial={2} />
          <DrumRoll items={YEARS} initial={5} />
        </div>
      </div>

      <ContinueButton onClick={onNext} />
    </div>
  );
}

// ─── Screen 4: Socialize frequency ────────────────────────────────────────────
const SOCIALIZE_OPTIONS = [
  '1 time / week',
  'Never',
  '2 times / week',
  '3-4 times / week',
  'All day / week',
];

function SingleSelectScreen({
  title, subtitle, options, onNext, onSkip, onBack, step,
}: {
  title: string; subtitle: string; options: string[];
  onNext: () => void; onSkip: () => void; onBack: () => void; step: number;
}) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#0a0a0a',
      display: 'flex', flexDirection: 'column',
    }}>
      <ProgressBar step={step} total={6} onSkip={onSkip} onBack={onBack} />

      <div style={{ flex: 1, padding: '12px 20px 0', overflowY: 'auto', scrollbarWidth: 'none' }}>
        <h1 style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 32, fontWeight: 700, color: 'white',
          lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: 8,
        }}>
          {title}
        </h1>
        <p style={{
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 14, color: 'rgba(255,255,255,0.4)',
          marginBottom: 28,
        }}>
          {subtitle}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {options.map((opt) => {
            const isSel = selected === opt;
            return (
              <motion.button
                key={opt}
                onClick={() => { setSelected(opt); try { navigator.vibrate?.(8); } catch (_) { } }}
                whileTap={{ scale: 0.98 }}
                style={{
                  width: '100%', padding: '17px 20px',
                  borderRadius: 14, cursor: 'pointer',
                  border: `1px solid ${isSel ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.15)'}`,
                  background: isSel ? 'rgba(255,255,255,0.08)' : 'transparent',
                  outline: 'none',
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 15, fontWeight: isSel ? 700 : 400,
                  color: 'white', textAlign: 'center',
                  transition: 'all 0.15s ease',
                }}
              >
                {opt}
              </motion.button>
            );
          })}
        </div>
      </div>

      <ContinueButton onClick={onNext} />
    </div>
  );
}

// ─── Screen 6: Configuring Profile — gravity physics bubble splash ─────────────

// Map interest IDs → emoji
const INTEREST_EMOJI: Record<string, string> = {
  art: '🎨', design: '✏️', music: '🎵', tech: '💻',
  fashion: '👗', film: '🎬', photo: '📸', arch: '🏛️',
  food: '🍜', sport: '⚡', gaming: '🎮', travel: '✈️',
  wellness: '🌿',
};

// Pastel bubble bg colours (dark-mode friendly tints, 25% opacity on black)
const BUBBLE_TINTS = [
  'rgba(252,228,236,0.18)', 'rgba(232,234,246,0.18)', 'rgba(224,247,250,0.18)',
  'rgba(249,251,231,0.18)', 'rgba(255,248,225,0.18)', 'rgba(243,229,245,0.18)',
  'rgba(232,245,233,0.18)', 'rgba(251,233,231,0.18)', 'rgba(225,245,254,0.18)',
  'rgba(241,248,233,0.18)', 'rgba(255,243,224,0.18)', 'rgba(237,231,246,0.18)',
];

// Solid pastel for the visible bubble (lighter, opaque)
const BUBBLE_COLORS = [
  '#fce4ec', '#e8eaf6', '#e0f7fa', '#f9fbe7',
  '#fff8e1', '#f3e5f5', '#e8f5e9', '#fbe9e7',
  '#e1f5fe', '#f1f8e9', '#fff3e0', '#ede7f6',
];

// Large unique emoji pool — 28 entries, all distinct
const UNIQUE_EMOJI_POOL = [
  '🎨', '✏️', '🎵', '💻', '👗', '🎬', '📸', '🏛️',
  '🍜', '⚡', '🎮', '✈️', '🌿', '📖', '🎧', '🌙',
  '🤝', '💪', '☕', '💎', '🌊', '🔥', '🎸', '🏔️',
  '🌸', '🦋', '💫', '🛸',
];

// Deterministic pseudo-random [0,1) from integer seed
function prng(seed: number): number {
  const s = Math.sin(seed * 9301 + 49297) * 233280;
  return Math.abs(s - Math.floor(s));
}

type PhysBubble = {
  id: number;
  emoji: string;
  color: string;
  r: number;
  cx: number;   // final center-x
  cy: number;   // final center-y
  delay: number;
};

/**
 * Gravity packing: drop circles one-by-one into a "box".
 * Each circle falls from the top and settles at the lowest available y
 * (highest pixel value) given the circles already placed — no overlaps guaranteed.
 */
function gravityPack(
  emojis: string[],
  W: number,
  floorY: number,
): PhysBubble[] {
  const settled: PhysBubble[] = [];

  for (let i = 0; i < emojis.length; i++) {
    const r = 32 + Math.round(prng(i * 3 + 7) * 14); // 32–46 px radius
    const GAP = 3; // minimum gap between circles

    // Assign x in 5 lanes with subtle jitter so distribution is even
    const lane = i % 5;
    const laneW = W / 5;
    const laneMid = laneW * lane + laneW / 2;
    const cx = Math.max(r + GAP, Math.min(W - r - GAP,
      laneMid + (prng(i * 3 + 1) - 0.5) * laneW * 0.55,
    ));

    // Start at floor, then push up by any settled circle that would overlap
    let cy = floorY - r;
    for (const s of settled) {
      const dx = Math.abs(cx - s.cx);
      const minDist = r + s.r + GAP;
      if (dx < minDist) {
        // This circle would collide — must sit above s
        const dyNeeded = Math.sqrt(minDist * minDist - dx * dx);
        const candidate = s.cy - dyNeeded;
        if (candidate < cy) cy = candidate; // push up
      }
    }

    settled.push({
      id: i,
      emoji: emojis[i],
      color: BUBBLE_COLORS[i % BUBBLE_COLORS.length],
      r,
      cx,
      cy,
      // Stagger drops: left→right within a "wave", waves top→bottom of pile
      delay: (lane * 0.07) + Math.floor(i / 5) * 0.12,
    });
  }

  return settled;
}

function ConfiguringScreen({ onNext, selectedInterests }: {
  onNext: () => void;
  selectedInterests: string[];
}) {
  useEffect(() => {
    const t = setTimeout(onNext, 3400);
    return () => clearTimeout(t);
  }, [onNext]);

  const bubbles = useMemo(() => {
    const W = typeof window !== 'undefined' ? window.innerWidth : 390;
    const H = typeof window !== 'undefined' ? window.innerHeight : 844;

    // Build unique emoji list: selected interests first, then fill from pool
    const pickedEmoji = selectedInterests
      .map((id) => INTEREST_EMOJI[id])
      .filter(Boolean) as string[];
    const seen = new Set(pickedEmoji);
    for (const e of UNIQUE_EMOJI_POOL) {
      if (!seen.has(e) && pickedEmoji.length < 22) {
        pickedEmoji.push(e);
        seen.add(e);
      }
    }

    // Floor at 58% of screen — pile occupies upper portion, text below
    return gravityPack(pickedEmoji, W, H * 0.58);
  }, [selectedInterests]);

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#000',
      overflow: 'hidden',
    }}>
      {/* Gravity-dropped emoji bubbles */}
      {bubbles.map((b) => (
        <motion.div
          key={b.id}
          // Start above screen (top: 0 is anchor, translate to negative y)
          initial={{ y: -(b.r * 2 + 20) }}
          // Settle at computed packed position
          animate={{ y: b.cy - b.r }}
          transition={{
            delay: b.delay,
            type: 'spring',
            stiffness: 280,   // firm enough to fall fast
            damping: 12,      // underdamped → bounces naturally on impact
            mass: 0.85,
          }}
          style={{
            position: 'absolute',
            left: b.cx - b.r,
            top: 0,
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: '50%',
            background: b.color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: b.r * 0.88,
            lineHeight: 1,
            userSelect: 'none',
          }}
        >
          {b.emoji}
        </motion.div>
      ))}

      {/* "Configuring your profile" — fades in below the pile */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 0.5 }}
        style={{
          position: 'absolute',
          top: '64%', left: 0, right: 0,
          textAlign: 'center',
          padding: '0 32px',
          pointerEvents: 'none',
        }}
      >
        <p style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 36, fontWeight: 700,
          color: 'white',
          letterSpacing: '-0.02em',
          lineHeight: 1.1,
        }}>
          Configuring your profile
        </p>
      </motion.div>
    </div>
  );
}


// ─── Screen 7: Hidden Gems checklist + slider CTA ─────────────────────────────
const GEM_ITEMS = [
  'Underground art pop-ups',
  'Limited edition drops',
  'Studio open houses',
  'After-dark socials',
  'Secret collab projects',
  'Invite-only showcases',
  'Flash critique circles',
  'Midnight print runs',
  'Community rituals',
  'Speculum artifact unlocks',
];

function SliderButton({ onComplete }: { onComplete: () => void }) {
  const x = useMotionValue(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const KNOB = 52;

  const onDragEnd = () => {
    if (!trackRef.current) return;
    const trackW = trackRef.current.clientWidth - KNOB;
    if (x.get() > trackW * 0.72) {
      animate(x, trackW, { type: 'spring', stiffness: 300, damping: 28 });
      setDone(true);
      setTimeout(onComplete, 400);
    } else {
      animate(x, 0, { type: 'spring', stiffness: 300, damping: 28 });
    }
  };

  return (
    <div
      ref={trackRef}
      style={{
        position: 'relative',
        height: KNOB + 8,
        background: '#1a1a1a',
        borderRadius: 999,
        overflow: 'hidden',
        cursor: done ? 'default' : undefined,
      }}
    >
      {/* Track label */}
      <span style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Rethink Sans, sans-serif',
        fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.6)',
        pointerEvents: 'none', userSelect: 'none',
      }}>
        Continue to App
      </span>

      {/* Green knob */}
      <motion.div
        drag="x"
        dragConstraints={trackRef}
        dragElastic={0}
        style={{
          position: 'absolute', left: 4, top: 4,
          width: KNOB, height: KNOB, borderRadius: '50%',
          background: '#22c55e',
          boxShadow: '0 3px 12px rgba(34,197,94,0.5)',
          x,
          cursor: 'grab',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 2,
        }}
        onDragEnd={onDragEnd}
        whileTap={{ cursor: 'grabbing', scale: 1.05 }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M5 10h10M11 6l4 4-4 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.div>
    </div>
  );
}

function HiddenGemsScreen({ onComplete }: { onComplete: () => void }) {
  const [checkedCount, setCheckedCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCheckedCount((c) => {
        if (c >= GEM_ITEMS.length) { clearInterval(interval); return c; }
        return c + 1;
      });
    }, 120);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000',
      display: 'flex', flexDirection: 'column',
      padding: '0 20px',
      paddingTop: 'max(env(safe-area-inset-top, 0px), 54px)',
    }}>
      <h1 style={{
        fontFamily: 'Cormorant Garamond, serif',
        fontSize: 34, fontWeight: 700, color: 'white',
        lineHeight: 1.15, letterSpacing: '-0.02em',
        marginBottom: 32,
      }}>
        Hidden gems you'll be able to tap into
      </h1>

      <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
        {GEM_ITEMS.map((item, i) => {
          const isChecked = i < checkedCount;
          return (
            <motion.div
              key={item}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 380, damping: 30 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                paddingBottom: 20,
              }}
            >
              {/* Checkbox */}
              <motion.div
                animate={{
                  background: isChecked ? '#22c55e' : 'transparent',
                  borderColor: isChecked ? '#22c55e' : 'rgba(255,255,255,0.35)',
                }}
                transition={{ duration: 0.2 }}
                style={{
                  width: 22, height: 22, borderRadius: 4, flexShrink: 0,
                  border: '2px solid rgba(255,255,255,0.35)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {isChecked && (
                  <motion.svg
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    width="12" height="12" viewBox="0 0 12 12" fill="none"
                  >
                    <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </motion.svg>
                )}
              </motion.div>

              <span style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 15, color: isChecked ? 'rgba(255,255,255,0.5)' : 'white',
                textDecoration: isChecked ? 'line-through' : 'none',
                transition: 'color 0.2s, text-decoration 0.2s',
              }}>
                {item}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Slider CTA */}
      <div style={{
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 36px)',
        paddingTop: 16,
      }}>
        <SliderButton onComplete={onComplete} />
      </div>
    </div>
  );
}

// ─── Main Onboarding orchestrator ─────────────────────────────────────────────
type Screen = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export function Onboarding() {
  const navigate = useNavigate();
  const [screen, setScreen] = useState<Screen>(0);
  // Lifted from InterestsScreen so ConfiguringScreen can read them
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const next = useCallback(() => {
    setScreen((s) => Math.min(s + 1, 6) as Screen);
  }, []);

  const back = useCallback(() => {
    setScreen((s) => Math.max(s - 1, 0) as Screen);
  }, []);

  const skip = useCallback(() => {
    // Jump to configuring screen (5) when skipping questionnaire steps
    setScreen(5);
  }, []);

  const finish = useCallback(() => {
    localStorage.setItem('specuflux_onboarded', '1');
    navigate('/', { replace: true });
  }, [navigate]);


  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={screen}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
        style={{ position: 'fixed', inset: 0 }}
      >
        {screen === 0 && <WelcomeScreen onNext={next} />}
        {screen === 1 && (
          <InterestsScreen
            onNext={next} onSkip={skip} onBack={back}
            selectedInterests={selectedInterests}
            onChangeInterests={setSelectedInterests}
          />
        )}
        {screen === 2 && <AgeScreen onNext={next} onSkip={skip} onBack={back} />}
        {screen === 3 && (
          <SingleSelectScreen
            title="How often do you like to socialize?"
            subtitle="Be real, no need to hide anything."
            options={SOCIALIZE_OPTIONS}
            onNext={next} onSkip={skip} onBack={back} step={3}
          />
        )}
        {screen === 4 && (
          <SingleSelectScreen
            title="Would any of these keywords describe you"
            subtitle="If not, please type in your flavour of human."
            options={['Alcoholic', 'Stoner', 'Monk', 'Fairy Godmother', 'Chad', 'Other']}
            onNext={next} onSkip={next} onBack={back} step={4}
          />
        )}
        {screen === 5 && <ConfiguringScreen onNext={next} selectedInterests={selectedInterests} />}
        {screen === 6 && <HiddenGemsScreen onComplete={finish} />}

      </motion.div>
    </AnimatePresence>
  );
}
