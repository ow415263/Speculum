/**
 * ProjectDetail — Full project profile + check-in flow
 * Route: /project/:id
 */

import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft, Camera, Star, CheckCircle,
  Users, MapPin, Zap,
} from 'lucide-react';
import { getProjectById, getProgramById } from '../data/mock';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    isVisited, markVisited, rateProject, getRating,
    savePhoto, capturedPhotos, awardXP,
  } = useApp();

  const project = getProjectById(id ?? '');
  const program = project ? getProgramById(project.programId) : undefined;

  const [hoverStar, setHoverStar] = useState(0);
  const [localRating, setLocalRating] = useState(getRating(id ?? ''));
  const [localPhoto, setLocalPhoto] = useState<string | null>(capturedPhotos[id ?? ''] ?? null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visited = isVisited(id ?? '');
  const color = program?.color ?? '#ff5b5b';

  if (!project || !program) {
    return (
      <div style={{
        background: '#0a0a0a', minHeight: '100dvh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <p style={{ fontFamily: 'Rethink Sans, sans-serif', color: '#6b7280' }}>
          Project not found
        </p>
      </div>
    );
  }

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setLocalPhoto(dataUrl);
      savePhoto(project.id, dataUrl);
      if (!visited) awardXP('TAKE_PHOTO', 'Photo captured', project.id);
    };
    reader.readAsDataURL(file);
  };

  const handleRate = (stars: number) => {
    setLocalRating(stars);
    rateProject(project.id, stars);
    try { navigator.vibrate?.(12); } catch (_) {}
    if (!visited) awardXP('RATE_PROJECT', 'Project rated', project.id);
  };

  const handleTapIn = () => {
    setSubmitting(true);
    try { navigator.vibrate?.([20, 10, 30, 10, 50]); } catch (_) {}

    markVisited(project.id);
    awardXP('VISIT_BOOTH', `Tapped in · ${project.projectTitle}`, project.id);

    // Confetti burst
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.7 },
      colors: [color, '#ffffff', '#ff5b5b'],
    });

    setTimeout(() => setSubmitting(false), 600);
  };

  const canSubmit = localRating > 0 && !visited;

  return (
    <div style={{
      background: '#0a0a0a',
      minHeight: '100dvh',
      overflowY: 'auto',
      overflowX: 'hidden',
      scrollbarWidth: 'none',
    }}>
      {/* ── Hero Image ───────────────────────────────────────────────────────── */}
      <div style={{ position: 'relative', height: 280 }}>
        <img
          src={project.coverImage}
          alt={project.projectTitle}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: `linear-gradient(180deg, rgba(10,10,10,0.35) 0%, #0a0a0a 100%)`,
        }} />

        {/* Back button */}
        <div style={{
          position: 'absolute',
          top: 'max(env(safe-area-inset-top, 0px), 54px)',
          left: 16,
        }}>
          <motion.button
            onClick={() => navigate(-1)}
            whileTap={{ scale: 0.88 }}
            style={{
              width: 38, height: 38, borderRadius: '50%',
              background: 'rgba(0,0,0,0.5)',
              border: '1px solid rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', backdropFilter: 'blur(8px)',
            }}
          >
            <ChevronLeft size={18} color="white" strokeWidth={2} />
          </motion.button>
        </div>

        {/* Visited badge */}
        {visited && (
          <div style={{
            position: 'absolute',
            top: 'max(env(safe-area-inset-top, 0px), 54px)',
            right: 16,
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 999,
            background: 'rgba(0,255,136,0.15)',
            border: '1px solid rgba(0,255,136,0.35)',
          }}>
            <CheckCircle size={13} color="#00ff88" />
            <span style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 12, fontWeight: 700, color: '#00ff88',
            }}>
              Tapped In
            </span>
          </div>
        )}

        {/* Program badge */}
        <div style={{
          position: 'absolute', bottom: 20, left: 20,
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '6px 14px', borderRadius: 999,
          background: 'rgba(0,0,0,0.6)',
          border: `1px solid ${color}44`,
          backdropFilter: 'blur(8px)',
        }}>
          <span style={{ fontSize: 14 }}>{program.emoji}</span>
          <span style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 12, fontWeight: 700, color,
          }}>
            {program.label}
          </span>
        </div>
      </div>

      {/* ── Content ───────────────────────────────────────────────────────────── */}
      <div style={{ padding: '0 20px', paddingBottom: 120 }}>

        {/* Title + booth */}
        <div style={{ paddingTop: 20, paddingBottom: 16 }}>
          <h1 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: 32, fontWeight: 700,
            color: 'white', letterSpacing: '-0.02em',
            marginBottom: 10,
          }}>
            {project.projectTitle}
          </h1>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '5px 12px', borderRadius: 999,
              background: 'rgba(255,255,255,0.06)',
            }}>
              <MapPin size={12} color={color} />
              <span style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 12, color: 'rgba(255,255,255,0.6)',
              }}>
                Booth {project.boothNumber}
              </span>
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '5px 12px', borderRadius: 999,
              background: 'rgba(255,255,255,0.06)',
            }}>
              <Users size={12} color={color} />
              <span style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 12, color: 'rgba(255,255,255,0.6)',
              }}>
                {project.teamMembers.length} member{project.teamMembers.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
          {project.tags.map((tag) => (
            <span key={tag} style={{
              padding: '4px 12px', borderRadius: 999,
              background: `${color}14`,
              border: `1px solid ${color}30`,
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 12, color, fontWeight: 600,
            }}>
              #{tag}
            </span>
          ))}
        </div>

        {/* Description */}
        <div style={{
          padding: 16, borderRadius: 16, marginBottom: 20,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}>
          <p style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 14, color: 'rgba(255,255,255,0.7)',
            lineHeight: 1.7,
          }}>
            {project.description}
          </p>
        </div>

        {/* Team */}
        <div style={{ marginBottom: 24 }}>
          <p style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 13, fontWeight: 700,
            color: 'rgba(255,255,255,0.4)',
            letterSpacing: '0.08em', textTransform: 'uppercase',
            marginBottom: 12,
          }}>
            The Team
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: project.teamMembers.length === 1 ? '1fr' : '1fr 1fr',
            gap: 10,
          }}>
            {project.teamMembers.map((member) => (
              <div key={member.name} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: 12, borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}>
                <img
                  src={member.avatar}
                  alt={member.name}
                  style={{
                    width: 38, height: 38, borderRadius: '50%',
                    objectFit: 'cover',
                    border: `2px solid ${color}33`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 13, fontWeight: 700, color: 'white',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {member.name}
                  </p>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 11, color: 'rgba(255,255,255,0.38)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── CHECK-IN SECTION ──────────────────────────────────────────────── */}
        {visited ? (
          /* Already visited state */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: 20, borderRadius: 20,
              background: 'rgba(0,255,136,0.06)',
              border: '1px solid rgba(0,255,136,0.2)',
              display: 'flex', flexDirection: 'column', gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircle size={20} color="#00ff88" />
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 15, fontWeight: 700, color: '#00ff88',
              }}>
                You tapped in at this booth
              </p>
            </div>

            {/* Photo thumbnail */}
            {localPhoto && (
              <img
                src={localPhoto}
                alt="Your capture"
                style={{
                  width: '100%', height: 180,
                  objectFit: 'cover', borderRadius: 12,
                  border: '1px solid rgba(0,255,136,0.2)',
                }}
              />
            )}

            {/* Stars review */}
            {localRating > 0 && (
              <div style={{ display: 'flex', gap: 4 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={20}
                    fill={s <= localRating ? color : 'transparent'}
                    color={s <= localRating ? color : 'rgba(255,255,255,0.2)'}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          /* Active check-in flow */
          <div style={{
            padding: 20, borderRadius: 20,
            background: `${color}08`,
            border: `1px solid ${color}25`,
            display: 'flex', flexDirection: 'column', gap: 16,
          }}>
            {/* Proximity pulse */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ position: 'relative', width: 28, height: 28 }}>
                {[1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.5 }}
                    style={{
                      position: 'absolute', inset: 0,
                      borderRadius: '50%',
                      border: `1.5px solid ${color}70`,
                    }}
                  />
                ))}
                <div style={{
                  position: 'absolute', inset: '25%',
                  borderRadius: '50%', background: color,
                }} />
              </div>
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 14, color: 'rgba(255,255,255,0.7)',
              }}>
                You're at this booth — experience it
              </p>
            </div>

            {/* Photo capture */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: 'none' }}
                onChange={handlePhotoCapture}
              />
              <motion.button
                onClick={() => fileInputRef.current?.click()}
                whileTap={{ scale: 0.97 }}
                style={{
                  width: '100%', padding: '14px 0',
                  borderRadius: 14,
                  background: localPhoto ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${localPhoto ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.10)'}`,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                }}
              >
                {localPhoto ? (
                  <>
                    <CheckCircle size={16} color="#00ff88" />
                    <span style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 14, fontWeight: 700, color: '#00ff88',
                    }}>
                      Photo captured — tap to retake
                    </span>
                  </>
                ) : (
                  <>
                    <Camera size={18} color="rgba(255,255,255,0.7)" />
                    <span style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.7)',
                    }}>
                      Capture your experience
                    </span>
                  </>
                )}
              </motion.button>

              {/* Photo preview */}
              <AnimatePresence>
                {localPhoto && (
                  <motion.img
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 140 }}
                    exit={{ opacity: 0, height: 0 }}
                    src={localPhoto}
                    alt="Preview"
                    style={{
                      width: '100%', objectFit: 'cover',
                      borderRadius: 10, marginTop: 8,
                      border: `1px solid ${color}30`,
                    }}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Star rating */}
            <div>
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 13, color: 'rgba(255,255,255,0.45)',
                marginBottom: 10,
              }}>
                Rate this project
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <motion.button
                    key={s}
                    whileTap={{ scale: 0.8 }}
                    onPointerEnter={() => setHoverStar(s)}
                    onPointerLeave={() => setHoverStar(0)}
                    onClick={() => handleRate(s)}
                    style={{
                      background: 'transparent', border: 'none',
                      cursor: 'pointer', padding: 4,
                    }}
                  >
                    <motion.div
                      animate={{ scale: s <= (hoverStar || localRating) ? 1.15 : 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    >
                      <Star
                        size={30}
                        fill={s <= (hoverStar || localRating) ? color : 'transparent'}
                        color={s <= (hoverStar || localRating) ? color : 'rgba(255,255,255,0.2)'}
                        strokeWidth={1.5}
                      />
                    </motion.div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Tap In CTA */}
            <motion.button
              onClick={handleTapIn}
              disabled={!canSubmit}
              whileTap={canSubmit ? { scale: 0.97 } : {}}
              style={{
                width: '100%', padding: '16px 0',
                borderRadius: 16, cursor: canSubmit ? 'pointer' : 'not-allowed',
                border: 'none', outline: 'none',
                background: canSubmit
                  ? `linear-gradient(135deg, ${program.gradient[0]}, ${program.gradient[1]})`
                  : 'rgba(255,255,255,0.06)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                transition: 'background 0.25s ease',
                boxShadow: canSubmit ? `0 4px 20px ${color}40` : 'none',
              }}
            >
              <AnimatePresence mode="wait">
                {submitting ? (
                  <motion.div
                    key="submitting"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Zap size={20} color="white" fill="white" />
                  </motion.div>
                ) : (
                  <motion.span
                    key="label"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 16, fontWeight: 800,
                      color: canSubmit ? 'white' : 'rgba(255,255,255,0.25)',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {canSubmit ? 'Tap In ✦' : localRating === 0 ? 'Rate to tap in' : 'Already tapped in'}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <p style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 11, color: 'rgba(255,255,255,0.25)',
              textAlign: 'center',
            }}>
              Earns +50 XP toward your Speculum allowlist
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
