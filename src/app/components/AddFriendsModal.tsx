/**
 * AddFriendsModal — bottom-sheet overlay triggered via the GooeyMenuButton.
 * Styled to match the NFCModal aesthetic: dark glass card, blurred backdrop.
 *
 * Stages: search → found → added
 */

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, UserPlus, Check, Link2, QrCode } from 'lucide-react';
import { useApp } from '../context/AppContext';

// ─── Mock nearby / suggested friends ─────────────────────────────────────────

const SUGGESTIONS = [
  {
    id: 'a', name: 'Jordan Lee', handle: '@jordanlee',
    avatar: 'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
    mutual: 3,
  },
  {
    id: 'b', name: 'Sam Okafor', handle: '@samokafor',
    avatar: 'https://images.unsplash.com/photo-1641903806973-17eaf2d2634f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
    mutual: 7,
  },
  {
    id: 'c', name: 'Alex Chen', handle: '@alexchen',
    avatar: 'https://images.unsplash.com/photo-1696136543834-8e0e90cea1ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
    mutual: 1,
  },
  {
    id: 'd', name: 'Priya Kapoor', handle: '@priyak',
    avatar: 'https://images.unsplash.com/photo-1596649300028-340ad0ec6146?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
    mutual: 5,
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export function AddFriendsModal() {
  const { addFriendsOpen, setAddFriendsOpen } = useApp();
  const [query, setQuery]     = useState('');
  const [added, setAdded]     = useState<Set<string>>(new Set());
  const inputRef              = useRef<HTMLInputElement>(null);

  const close = () => {
    setAddFriendsOpen(false);
    setTimeout(() => {
      setQuery('');
      setAdded(new Set());
    }, 400);
  };

  const addFriend = (id: string) => {
    setAdded(prev => new Set(prev).add(id));
    try { navigator.vibrate?.([12, 6, 12]); } catch (_) {}
  };

  const filtered = SUGGESTIONS.filter(s =>
    s.name.toLowerCase().includes(query.toLowerCase()) ||
    s.handle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AnimatePresence>
      {addFriendsOpen && (
        <>
          {/* ── Blurred dark backdrop ─────────────────────────────────────── */}
          <motion.div
            key="af-backdrop"
            style={{
              position: 'fixed', inset: 0, zIndex: 50,
              background: 'rgba(0,0,0,0.85)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />

          {/* ── Bottom sheet ─────────────────────────────────────────────── */}
          <motion.div
            key="af-sheet"
            style={{
              position: 'fixed', inset: 0, zIndex: 51,
              display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
              padding: '0 16px 24px',
              pointerEvents: 'none',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              style={{
                width: '100%', maxWidth: 420,
                background: '#0d0d0d',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 28,
                overflow: 'hidden',
                pointerEvents: 'auto',
              }}
              initial={{ y: 100, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 100, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={e => e.stopPropagation()}
            >
              {/* ── Header ─────────────────────────────────────────────── */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '20px 20px 16px',
              }}>
                <div>
                  <h2 style={{
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: 22, fontWeight: 700,
                    color: 'white', margin: 0,
                  }}>
                    Add Friends
                  </h2>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 12, color: '#6b7280', marginTop: 2,
                  }}>
                    Find people at your events
                  </p>
                </div>
                <motion.button
                  onClick={close}
                  whileTap={{ scale: 0.88 }}
                  style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: 'rgba(255,255,255,0.06)',
                    border: 'none', cursor: 'pointer', outline: 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  <X size={15} color="#9ca3af" />
                </motion.button>
              </div>

              {/* ── Search input ────────────────────────────────────────── */}
              <div style={{ padding: '0 20px 16px' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 14, padding: '10px 14px',
                }}>
                  <Search size={14} color="#4b5563" strokeWidth={2} />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="search by name or handle…"
                    style={{
                      flex: 1, background: 'transparent',
                      border: 'none', outline: 'none',
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 14, color: 'rgba(255,255,255,0.85)',
                    }}
                  />
                </div>
              </div>

              {/* ── Nearby / suggested list ─────────────────────────────── */}
              <div style={{ padding: '0 20px' }}>
                <p style={{
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 11, color: '#4b5563',
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  marginBottom: 10,
                }}>
                  {query ? 'results' : 'nearby at your events'}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <AnimatePresence mode="popLayout">
                    {filtered.map((person, i) => (
                      <motion.div
                        key={person.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92 }}
                        transition={{ delay: i * 0.04, type: 'spring', stiffness: 360, damping: 28 }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12,
                          padding: '10px 12px',
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(255,255,255,0.06)',
                          borderRadius: 16,
                        }}
                      >
                        {/* Avatar */}
                        <div style={{
                          width: 40, height: 40, borderRadius: '50%',
                          overflow: 'hidden', flexShrink: 0,
                          border: '1.5px solid rgba(255,255,255,0.10)',
                        }}>
                          <img src={person.avatar} alt={person.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{
                            fontFamily: 'Rethink Sans, sans-serif',
                            fontSize: 14, color: 'white', fontWeight: 600,
                            margin: 0,
                          }}>
                            {person.name}
                          </p>
                          <p style={{
                            fontFamily: 'Rethink Sans, sans-serif',
                            fontSize: 12, color: '#6b7280', margin: 0,
                          }}>
                            {person.handle} · {person.mutual} mutual
                          </p>
                        </div>

                        {/* Add button */}
                        <motion.button
                          onClick={() => addFriend(person.id)}
                          whileTap={{ scale: 0.88 }}
                          animate={added.has(person.id)
                            ? { background: 'rgba(0,255,136,0.12)', borderColor: 'rgba(0,255,136,0.3)' }
                            : { background: 'rgba(255,255,255,0.07)', borderColor: 'rgba(255,255,255,0.14)' }
                          }
                          style={{
                            flexShrink: 0,
                            width: 32, height: 32, borderRadius: '50%',
                            border: '1px solid rgba(255,255,255,0.14)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: added.has(person.id) ? 'default' : 'pointer',
                            outline: 'none',
                            WebkitTapHighlightColor: 'transparent',
                          }}
                        >
                          <AnimatePresence mode="wait">
                            {added.has(person.id) ? (
                              <motion.div key="check"
                                initial={{ scale: 0, rotate: -20 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                              >
                                <Check size={13} color="#00ff88" strokeWidth={2.5} />
                              </motion.div>
                            ) : (
                              <motion.div key="add" initial={{ scale: 1 }} exit={{ scale: 0 }}>
                                <UserPlus size={13} color="rgba(255,255,255,0.7)" strokeWidth={2} />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {filtered.length === 0 && (
                    <motion.p
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      style={{
                        fontFamily: 'Rethink Sans, sans-serif',
                        fontSize: 13, color: '#4b5563',
                        textAlign: 'center', padding: '20px 0',
                      }}
                    >
                      No results for "{query}"
                    </motion.p>
                  )}
                </div>
              </div>

              {/* ── Invite via link ─────────────────────────────────────── */}
              <div style={{ padding: '16px 20px 24px', display: 'flex', gap: 10 }}>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  style={{
                    flex: 1, padding: '12px 0', borderRadius: 14,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    cursor: 'pointer', outline: 'none',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  <Link2 size={14} color="rgba(255,255,255,0.55)" strokeWidth={2} />
                  <span style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 13, color: 'rgba(255,255,255,0.65)',
                  }}>
                    Copy invite link
                  </span>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  style={{
                    flex: 1, padding: '12px 0', borderRadius: 14,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    cursor: 'pointer', outline: 'none',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  <QrCode size={14} color="rgba(255,255,255,0.55)" strokeWidth={2} />
                  <span style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 13, color: 'rgba(255,255,255,0.65)',
                  }}>
                    Show QR code
                  </span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
