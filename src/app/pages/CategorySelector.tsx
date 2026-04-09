/**
 * CategorySelector — "What are you feeling?" (city mode)
 *                  — "Which programs are you exploring?" (show mode)
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { ChevronLeft, Search, Check, ArrowRight } from 'lucide-react';
import { categories, gbcPrograms, SHOW_MODE } from '../data/mock';
import { useApp } from '../context/AppContext';

const PROMINENCE = [0.55, 0.62, 0.72, 0.82, 1.0, 1.0, 0.82, 0.72, 0.62, 0.55];

export function CategorySelector() {
  const navigate = useNavigate();
  const { toggleProgram, isProgram, selectedPrograms } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  // ── SHOW MODE: Program multi-select ────────────────────────────────────────
  if (SHOW_MODE) {
    const filtered = search.trim()
      ? gbcPrograms.filter((p) =>
        p.label.toLowerCase().includes(search.toLowerCase()) ||
        p.department.toLowerCase().includes(search.toLowerCase())
      )
      : gbcPrograms;

    const hasSelection = selectedPrograms.length > 0;

    return (
      <div
        className="flex flex-col"
        style={{ background: '#0a0a0a', height: '100%', minHeight: '100dvh' }}
      >
        {/* Header */}
        <div
          className="flex-shrink-0 flex items-center justify-between px-4 pb-3"
          style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 54px)' }}
        >
          <motion.button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center rounded-full cursor-pointer"
            style={{
              width: 36, height: 36,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
            whileTap={{ scale: 0.88 }}
          >
            <ChevronLeft size={17} color="rgba(255,255,255,0.7)" strokeWidth={2} />
          </motion.button>

          <AnimatePresence mode="wait">
            {searchOpen ? (
              <motion.div
                key="search"
                className="flex-1 mx-3 flex items-center gap-2 px-3 py-2 rounded-full"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Search size={13} color="#555" strokeWidth={2} />
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search programs..."
                  onBlur={() => { if (!search) setSearchOpen(false); }}
                  style={{
                    background: 'transparent', border: 'none', outline: 'none',
                    fontFamily: 'Rethink Sans, sans-serif', fontSize: 14,
                    color: 'rgba(255,255,255,0.75)', width: '100%',
                  }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ textAlign: 'center' }}
              >
                <h1 style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: 18,
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.92)',
                  letterSpacing: '0.01em',
                }}>
                  GBC YES Show
                </h1>
                <p style={{
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 11,
                  color: 'rgba(255,255,255,0.35)',
                  marginTop: 2,
                }}>
                  Which programs are you exploring?
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            onClick={() => setSearchOpen((v) => !v)}
            className="flex items-center justify-center rounded-full cursor-pointer"
            style={{
              width: 36, height: 36,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
            whileTap={{ scale: 0.88 }}
          >
            <Search size={15} color="rgba(255,255,255,0.7)" strokeWidth={2} />
          </motion.button>
        </div>

        {/* Selection count pill */}
        <AnimatePresence>
          {hasSelection && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ paddingLeft: 16, paddingRight: 16, paddingBottom: 10 }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: 'rgba(255,91,91,0.12)',
                  border: '1px solid rgba(255,91,91,0.3)',
                }}>
                  <div style={{
                    width: 6, height: 6, borderRadius: '50%', background: '#ff5b5b',
                  }} />
                  <span style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 12,
                    color: '#ff9999',
                    fontWeight: 600,
                  }}>
                    {selectedPrograms.length} program{selectedPrograms.length !== 1 ? 's' : ''} selected
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Program list */}
        <div
          className="flex-1 px-4"
          style={{
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            WebkitOverflowScrolling: 'touch',
            paddingBottom: hasSelection ? 140 : 60,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filtered.map((prog, i) => {
              const prominence = PROMINENCE[i % PROMINENCE.length];
              const isSel = isProgram(prog.id);

              return (
                <motion.div
                  key={prog.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: prominence, x: 0 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 360, damping: 32 }}
                  onClick={() => toggleProgram(prog.id)}
                  whileTap={{ scale: 0.975 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 16px',
                    borderRadius: 16,
                    background: isSel ? `${prog.color}12` : 'rgba(255,255,255,0.035)',
                    border: `1px solid ${isSel ? `${prog.color}45` : 'rgba(255,255,255,0.07)'}`,
                    cursor: 'pointer',
                    transition: 'background 0.18s ease, border-color 0.18s ease',
                  }}
                >
                  {/* Icon swatch */}
                  <div style={{
                    width: 44, height: 44,
                    borderRadius: 12,
                    background: `linear-gradient(135deg, ${prog.gradient[0]}, ${prog.gradient[1]})`,
                    flexShrink: 0,
                    boxShadow: isSel ? `0 0 14px ${prog.color}50` : 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s ease',
                    fontSize: 18,
                  }}>
                    {prog.emoji}
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 15,
                      fontWeight: isSel ? 700 : 500,
                      color: isSel ? prog.color : `rgba(255,255,255,${0.55 + prominence * 0.45})`,
                      letterSpacing: '-0.01em',
                      marginBottom: 2,
                      transition: 'all 0.18s ease',
                    }}>
                      {prog.label}
                    </p>
                    <p style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 11,
                      color: 'rgba(255,255,255,0.28)',
                      letterSpacing: '0.02em',
                      textTransform: 'uppercase',
                    }}>
                      {prog.department}
                    </p>
                  </div>

                  {/* Multi-select checkbox */}
                  <motion.div
                    animate={{ scale: isSel ? 1 : 0.85 }}
                    style={{
                      width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                      border: `1.5px solid ${isSel ? prog.color : 'rgba(255,255,255,0.18)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: isSel ? prog.color : 'transparent',
                      transition: 'border-color 0.18s ease, background 0.18s ease',
                    }}
                  >
                    <AnimatePresence>
                      {isSel && (
                        <motion.div
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                        >
                          <Check size={13} color="#000" strokeWidth={3} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Sticky CTA */}
        <AnimatePresence>
          {hasSelection && (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              style={{
                position: 'fixed',
                bottom: 0,
                left: 0, right: 0,
                padding: '16px 20px',
                paddingBottom: 'max(20px, env(safe-area-inset-bottom, 20px))',
                background: 'linear-gradient(0deg, #0a0a0a 70%, transparent)',
              }}
            >
              <motion.button
                onClick={() => navigate('/map')}
                whileTap={{ scale: 0.97 }}
                style={{
                  width: '100%',
                  padding: '16px 0',
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, #ff5b5b, #ff3333)',
                  border: 'none',
                  outline: 'none',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                  boxShadow: '0 4px 24px rgba(255,60,60,0.35)',
                }}
              >
                <span style={{
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 16,
                  fontWeight: 800,
                  color: 'white',
                  letterSpacing: '-0.02em',
                }}>
                  Explore the Show
                </span>
                <ArrowRight size={18} color="white" strokeWidth={2.5} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ── CITY MODE: Original single-select behavior ──────────────────────────────
  const filtered = search.trim()
    ? categories.filter((c) =>
      c.label.toLowerCase().includes(search.toLowerCase())
    )
    : categories;

  const handleSelect = (catId: string) => {
    setSelected(catId);
    try { navigator.vibrate?.(15); } catch (_) { }
    setTimeout(() => navigate(`/category/${catId}`), 120);
  };

  return (
    <div className="flex flex-col"
      style={{ background: '#0a0a0a', height: '100%', minHeight: '100dvh' }}>

      <div className="flex-shrink-0 flex items-center justify-between px-4 pb-5"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 54px)' }}>
        <motion.button
          onClick={() => navigate(-1)}
          className="flex items-center justify-center rounded-full cursor-pointer"
          style={{
            width: 36, height: 36,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
          whileTap={{ scale: 0.88 }}
        >
          <ChevronLeft size={17} color="rgba(255,255,255,0.7)" strokeWidth={2} />
        </motion.button>

        <AnimatePresence mode="wait">
          {searchOpen ? (
            <motion.div
              key="search-input"
              className="flex-1 mx-3 flex items-center gap-2 px-3 py-2 rounded-full"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Search size={13} color="#555" strokeWidth={2} />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                onBlur={() => { if (!search) setSearchOpen(false); }}
                style={{
                  background: 'transparent', border: 'none', outline: 'none',
                  fontFamily: 'Rethink Sans, sans-serif', fontSize: 14,
                  color: 'rgba(255,255,255,0.75)', width: '100%',
                }}
              />
            </motion.div>
          ) : (
            <motion.h1
              key="title"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: 20, fontWeight: 700,
                color: 'rgba(255,255,255,0.92)',
                letterSpacing: '0.01em',
              }}
            >
              What are you feeling?
            </motion.h1>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setSearchOpen((v) => !v)}
          className="flex items-center justify-center rounded-full cursor-pointer"
          style={{
            width: 36, height: 36,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
          whileTap={{ scale: 0.88 }}
        >
          <Search size={15} color="rgba(255,255,255,0.7)" strokeWidth={2} />
        </motion.button>
      </div>

      <div className="flex-1 px-4 pb-36" style={{ overflowY: 'auto', scrollbarWidth: 'none' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((cat, i) => {
            const prominence = PROMINENCE[i % PROMINENCE.length];
            const isSel = selected === cat.id;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: prominence, x: 0 }}
                transition={{ delay: i * 0.04, type: 'spring', stiffness: 360, damping: 32 }}
                onClick={() => handleSelect(cat.id)}
                whileTap={{ scale: 0.975 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '12px 16px', borderRadius: 14,
                  background: isSel ? `${cat.color}18` : 'rgba(255,255,255,0.035)',
                  border: `1px solid ${isSel ? `${cat.color}40` : 'rgba(255,255,255,0.07)'}`,
                  cursor: 'pointer', minHeight: prominence >= 0.9 ? 68 : 58,
                }}
              >
                <div style={{
                  width: prominence >= 0.9 ? 44 : 36,
                  height: prominence >= 0.9 ? 44 : 36,
                  borderRadius: 10,
                  background: `linear-gradient(135deg, ${cat.gradient[0]}, ${cat.gradient[1]})`,
                  flexShrink: 0,
                  boxShadow: isSel ? `0 0 12px ${cat.color}55` : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontSize: prominence >= 0.9 ? 18 : 14 }}>{cat.emoji}</span>
                </div>
                <span style={{
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: prominence >= 0.9 ? 17 : 15,
                  color: isSel ? cat.color : `rgba(255,255,255,${0.55 + prominence * 0.45})`,
                  fontWeight: isSel ? 700 : 500, flex: 1,
                }}>
                  {cat.label}
                </span>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                  border: `1.5px solid ${isSel ? cat.color : 'rgba(255,255,255,0.2)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: isSel ? `${cat.color}20` : 'transparent',
                }}>
                  {isSel && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      style={{ width: 11, height: 11, borderRadius: '50%', background: cat.color }}
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}