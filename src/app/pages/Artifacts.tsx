/**
 * Artifacts — Speculum allowlist tier progress + locked/unlocked drops
 */

import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { ChevronLeft, Lock, Zap, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getTierForXP, getNextTier, getProgressToNextTier, TIERS,
} from '../utils/xpSystem';
import confetti from 'canvas-confetti';
import { useEffect, useRef } from 'react';

const ARTIFACTS = [
  {
    id: 'phone-case',
    name: 'Phone Case',
    tagline: 'Limited Edition · Speculum S/S 26',
    description:
      'Matte black textured case with the Speculum sigil embossed on the back. 500 units. No restock.',
    image:
      'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    requiredTier: 'Insider',
    requiredXP: 100,
    color: '#FF6B35',
  },
  {
    id: 'monster-figurine',
    name: 'Monster Figurine',
    tagline: 'Collectible · Speculum Creatures Vol.1',
    description:
      'Hand-painted resin figurine, 18cm. Each one is slightly different. Character assigned at random from 12 creatures.',
    image:
      'https://images.unsplash.com/photo-1609710228159-0fa9bd7e0827?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    requiredTier: 'Flux',
    requiredXP: 300,
    color: '#BB86FC',
  },
  {
    id: 'exclusive-drop',
    name: 'Exclusive Drop',
    tagline: 'TBA · Speculum Tier',
    description: 'Something is coming. Only Speculum-tier holders will find out what.',
    image:
      'https://images.unsplash.com/photo-1558655146-364adaf1fcc9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=600',
    requiredTier: 'Speculum',
    requiredXP: 600,
    color: '#ff5b5b',
  },
];

export function Artifacts() {
  const navigate = useNavigate();
  const { xp, tier, tierColor, xpHistory, visitedProjects, ratedProjects } = useApp();
  const currentTier = getTierForXP(xp);
  const nextTier = getNextTier(xp);
  const progress = getProgressToNextTier(xp);
  const celebratedRef = useRef<string>('');

  // Confetti on first unlock
  useEffect(() => {
    if (tier !== 'Lurker' && celebratedRef.current !== tier) {
      celebratedRef.current = tier;
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
        colors: [tierColor, '#ffffff', '#ff5b5b'],
      });
    }
  }, [tier, tierColor]);

  const stats = [
    { label: 'Booths Tapped', value: visitedProjects.length },
    { label: 'Projects Rated', value: Object.keys(ratedProjects).length },
    { label: 'XP Earned', value: xp },
  ];

  return (
    <div
      style={{
        background: '#0a0a0a',
        minHeight: '100dvh',
        overflowY: 'auto',
        scrollbarWidth: 'none',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '0 16px', paddingBottom: 16,
          paddingTop: 'max(env(safe-area-inset-top, 0px), 54px)',
        }}
      >
        <motion.button
          onClick={() => navigate(-1)}
          whileTap={{ scale: 0.88 }}
          style={{
            width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ChevronLeft size={17} color="rgba(255,255,255,0.7)" strokeWidth={2} />
        </motion.button>
        <div>
          <h1 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: 22, fontWeight: 700, color: 'white',
          }}>
            Artifacts
          </h1>
          <p style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 11, color: 'rgba(255,255,255,0.3)',
          }}>
            Your Speculum allowlist status
          </p>
        </div>
      </div>

      <div style={{ padding: '0 16px', paddingBottom: 120 }}>

        {/* Tier card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            padding: 20, borderRadius: 20, marginBottom: 16,
            background: `linear-gradient(135deg, ${currentTier.color}12, ${currentTier.color}06)`,
            border: `1px solid ${currentTier.color}35`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 10, fontWeight: 700,
                color: currentTier.color,
                letterSpacing: '0.12em', textTransform: 'uppercase',
                marginBottom: 4,
              }}>
                Current Tier
              </p>
              <h2 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: 28, fontWeight: 700,
                color: 'white', letterSpacing: '-0.01em',
              }}>
                {currentTier.name}
              </h2>
            </div>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: `${currentTier.color}18`,
              border: `2px solid ${currentTier.color}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Zap size={24} color={currentTier.color} fill={currentTier.color} />
            </div>
          </div>

          {/* XP display */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 10 }}>
            <span style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 32, fontWeight: 800,
              color: 'white', letterSpacing: '-0.03em',
            }}>
              {xp}
            </span>
            <span style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 14, color: 'rgba(255,255,255,0.4)',
            }}>
              XP
            </span>
            {nextTier && (
              <span style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 12, color: 'rgba(255,255,255,0.3)',
                marginLeft: 4,
              }}>
                · {nextTier.min - xp} to {nextTier.name}
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div style={{
            height: 6, borderRadius: 3,
            background: 'rgba(255,255,255,0.08)',
            overflow: 'hidden',
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                height: '100%', borderRadius: 3,
                background: `linear-gradient(90deg, ${currentTier.color}, ${nextTier?.color ?? currentTier.color})`,
              }}
            />
          </div>

          {nextTier && (
            <p style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 11, color: 'rgba(255,255,255,0.3)',
              marginTop: 8,
            }}>
              Next: {nextTier.name} — {nextTier.artifact}
            </p>
          )}
        </motion.div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 20 }}>
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              style={{
                padding: '12px 8px',
                borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                textAlign: 'center',
              }}
            >
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 22, fontWeight: 800, color: 'white',
                letterSpacing: '-0.03em',
              }}>
                {s.value}
              </p>
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 10, color: 'rgba(255,255,255,0.3)',
                marginTop: 2,
              }}>
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Artifact cards */}
        <p style={{
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 11, fontWeight: 700,
          color: 'rgba(255,255,255,0.3)',
          letterSpacing: '0.1em', textTransform: 'uppercase',
          marginBottom: 12,
        }}>
          Allowlist Drops
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {ARTIFACTS.map((artifact, i) => {
            const unlocked = xp >= artifact.requiredXP;
            return (
              <motion.div
                key={artifact.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                style={{
                  borderRadius: 18,
                  overflow: 'hidden',
                  border: unlocked
                    ? `1px solid ${artifact.color}40`
                    : '1px solid rgba(255,255,255,0.07)',
                  position: 'relative',
                }}
              >
                {/* Cover image */}
                <div style={{ position: 'relative', height: 140 }}>
                  <img
                    src={artifact.image}
                    alt={artifact.name}
                    style={{
                      width: '100%', height: '100%', objectFit: 'cover',
                      filter: unlocked ? 'none' : 'grayscale(100%) brightness(0.4)',
                      transition: 'filter 0.3s ease',
                    }}
                  />
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: unlocked
                      ? `linear-gradient(0deg, #0a0a0a 0%, transparent 60%)`
                      : 'linear-gradient(0deg, #0a0a0a 0%, rgba(10,10,10,0.7) 100%)',
                  }} />

                  {/* Lock / Unlocked badge */}
                  <div style={{
                    position: 'absolute', top: 12, right: 12,
                    display: 'flex', alignItems: 'center', gap: 5,
                    padding: '5px 10px', borderRadius: 999,
                    background: unlocked ? `${artifact.color}25` : 'rgba(0,0,0,0.6)',
                    border: `1px solid ${unlocked ? artifact.color + '50' : 'rgba(255,255,255,0.15)'}`,
                  }}>
                    {unlocked ? (
                      <Star size={11} color={artifact.color} fill={artifact.color} />
                    ) : (
                      <Lock size={11} color="rgba(255,255,255,0.4)" />
                    )}
                    <span style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 10, fontWeight: 700,
                      color: unlocked ? artifact.color : 'rgba(255,255,255,0.4)',
                    }}>
                      {unlocked ? "You're in" : `${artifact.requiredXP} XP`}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div style={{
                  padding: '14px 16px 16px',
                  background: '#0f0f0f',
                }}>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 9, fontWeight: 700,
                    color: unlocked ? artifact.color : 'rgba(255,255,255,0.2)',
                    letterSpacing: '0.1em', textTransform: 'uppercase',
                    marginBottom: 4,
                  }}>
                    {artifact.tagline}
                  </p>
                  <p style={{
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: 20, fontWeight: 700,
                    color: unlocked ? 'white' : 'rgba(255,255,255,0.3)',
                    marginBottom: 8,
                  }}>
                    {artifact.name}
                  </p>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 13,
                    color: unlocked ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.2)',
                    lineHeight: 1.55,
                  }}>
                    {unlocked ? artifact.description : `Unlock at ${artifact.requiredTier} tier (${artifact.requiredXP} XP)`}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* XP activity feed */}
        {xpHistory.length > 0 && (
          <>
            <p style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 11, fontWeight: 700,
              color: 'rgba(255,255,255,0.3)',
              letterSpacing: '0.1em', textTransform: 'uppercase',
              marginTop: 24, marginBottom: 12,
            }}>
              Activity
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {xpHistory.slice(0, 8).map((entry) => (
                <div key={entry.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', borderRadius: 12,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}>
                  <div style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: tierColor, flexShrink: 0,
                  }} />
                  <span style={{
                    flex: 1,
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 13, color: 'rgba(255,255,255,0.6)',
                    textTransform: 'capitalize',
                  }}>
                    {entry.label}
                  </span>
                  <span style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 13, fontWeight: 700,
                    color: tierColor,
                  }}>
                    +{entry.amount} XP
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
