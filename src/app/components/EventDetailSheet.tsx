/**
 * EventDetailSheet — full product / event detail
 *
 * Slides up from the bottom. Includes:
 * • Hero image + category pill
 * • Title, date, price
 * • Venue / attendees grid
 * • Description + tags
 * ─── UGC ────────────────────────────────────────────────────────────
 * • Vibe Check rating bar
 * • Who's Going (overlapping avatars)
 * • Reactions (emoji + count pills)
 * • From the Crowd (3 comments)
 * ─── Actions ─────────────────────────────────────────────────────────
 * • Add to Plan · Directions · Share
 */

import { motion, AnimatePresence } from 'motion/react';
import { X, MapPin, Users, Share2, Navigation, CheckCircle } from 'lucide-react';
import { Event, getCategoryById } from '../data/mock';
import { useApp } from '../context/AppContext';

// ─── Mock UGC data ────────────────────────────────────────────────────────────
const GOING_AVATARS = [
  'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
  'https://images.unsplash.com/photo-1641903806973-17eaf2d2634f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
  'https://images.unsplash.com/photo-1696136543834-8e0e90cea1ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
  'https://images.unsplash.com/photo-1596649300028-340ad0ec6146?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
];

const REACTIONS = [
  { emoji: '🔥', label: 'Fire', count: 234 },
  { emoji: '😭', label: 'Need to go', count: 189 },
  { emoji: '💀', label: 'Gonna be wild', count: 97 },
  { emoji: '✨', label: 'Vibes', count: 312 },
];

const COMMENTS = [
  {
    name:   'Jordan P.',
    avatar: 'https://images.unsplash.com/photo-1641903806973-17eaf2d2634f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
    text:   'Went last month, the energy was absolutely unreal. Do not sleep on this.',
    time:   '2h ago',
  },
  {
    name:   'Sam T.',
    avatar: 'https://images.unsplash.com/photo-1696136543834-8e0e90cea1ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
    text:   'Bringing the whole squad. Who else is going??? 👀',
    time:   '5h ago',
  },
  {
    name:   'Alex M.',
    avatar: 'https://images.unsplash.com/photo-1596649300028-340ad0ec6146?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
    text:   'Already got my ticket. This is the one for this weekend fr.',
    time:   '1d ago',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function VibeBar({ color }: { color: string }) {
  const filled = 4; // out of 5
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'white', fontWeight: 700 }}>
          Vibe Check
        </span>
        <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#6b7280' }}>
          4.2 · 234 reactions
        </span>
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} style={{
            flex: 1, height: 6, borderRadius: 3,
            background: i < filled ? color : 'rgba(255,255,255,0.1)',
            opacity: i < filled ? (1 - i * 0.08) : 1,
          }} />
        ))}
      </div>
    </div>
  );
}

// ─── Main sheet content ───────────────────────────────────────────────────────
interface EventDetailSheetProps {
  event:   Event | null;
  onClose: () => void;
}

function SheetContent({ event, onClose }: { event: Event; onClose: () => void }) {
  const { addToBasket, removeFromBasket, isInBasket } = useApp();
  const cat      = getCategoryById(event.categoryId);
  const inBasket = isInBasket(event.id);
  const color    = cat?.color ?? '#fff';

  const handleBasket = () => {
    if (inBasket) removeFromBasket(event.id);
    else {
      addToBasket(event);
      try { navigator.vibrate?.([20, 10, 40]); } catch (_) {}
    }
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(5px)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onTap={onClose}
      />

      {/* Sheet */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-50 overflow-hidden"
        style={{ borderRadius: '24px 24px 0 0', background: '#0a0a0a', maxHeight: '92vh' }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 35 }}
      >
        {/* Pull indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 12, paddingBottom: 8 }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.18)' }} />
        </div>

        {/* Hero image */}
        <div style={{ position: 'relative', height: 220 }}>
          <img src={event.image} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(0deg, #0a0a0a 0%, rgba(10,10,10,0.3) 60%)',
          }} />

          {/* Close */}
          <motion.button
            onClick={onClose}
            className="absolute top-3 right-4 p-2 rounded-full cursor-pointer"
            style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.15)' }}
            whileTap={{ scale: 0.9 }}
          >
            <X size={15} color="white" />
          </motion.button>

          {/* Category pill */}
          {cat && (
            <div className="absolute top-3 left-4 px-3 py-1.5 rounded-full flex items-center gap-1.5"
              style={{ background: `${cat.color}22`, border: `1px solid ${cat.color}55`, backdropFilter: 'blur(8px)' }}>
              <span style={{ fontSize: 13 }}>{cat.emoji}</span>
              <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: cat.color, fontWeight: 600 }}>
                {cat.label}
              </span>
            </div>
          )}
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto px-5 pb-10" style={{ maxHeight: 'calc(92vh - 244px)' }}>

          {/* ── Title & meta ────────────────────────────────────────────── */}
          <div style={{ paddingTop: 16, paddingBottom: 12 }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 26, fontWeight: 700, color: 'white', marginBottom: 8 }}>
              {event.title}
            </h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(255,255,255,0.07)', fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#9ca3af' }}>
                {event.date} · {event.time}
              </span>
              <span className="px-2.5 py-1 rounded-full"
                style={{ background: `${color}22`, fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color, fontWeight: 700 }}>
                {event.price}
              </span>
            </div>
          </div>

          {/* ── Venue / attendees ───────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[
              { icon: <MapPin size={15} color={color} strokeWidth={2} />, label: 'Venue', val: event.venue, sub: event.neighborhood },
              { icon: <Users  size={15} color={color} strokeWidth={2} />, label: 'Attending', val: event.attendees.toLocaleString(), sub: 'people going' },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-2.5 p-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ marginTop: 1, flexShrink: 0 }}>{item.icon}</div>
                <div>
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280', marginBottom: 2 }}>{item.label}</p>
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: 'white', fontWeight: 600 }}>{item.val}</p>
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280' }}>{item.sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Description ─────────────────────────────────────────────── */}
          <div className="p-4 rounded-2xl mb-5"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: '#d1d5db', lineHeight: 1.65 }}>
              {event.description}
            </p>
          </div>

          {/* Tags */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
            {event.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 rounded-full"
                style={{
                  background: `${color}15`, border: `1px solid ${color}33`,
                  fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color, fontWeight: 500,
                }}>
                #{tag}
              </span>
            ))}
          </div>

          {/* ── UGC: Vibe Check ─────────────────────────────────────────── */}
          <div className="mb-6 p-4 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <VibeBar color={color} />
          </div>

          {/* ── UGC: Who's Going ────────────────────────────────────────── */}
          <div className="mb-6">
            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'white', fontWeight: 700, marginBottom: 12 }}>
              Who's Going
            </p>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {GOING_AVATARS.map((src, i) => (
                <img key={i} src={src} alt="" style={{
                  width: 36, height: 36, borderRadius: '50%',
                  objectFit: 'cover', border: '2px solid #0a0a0a',
                  marginLeft: i > 0 ? -10 : 0,
                }} />
              ))}
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                border: '2px solid #0a0a0a',
                marginLeft: -10,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 10, color: '#9ca3af' }}>
                  +{(event.attendees - GOING_AVATARS.length).toLocaleString()}
                </span>
              </div>
              <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#6b7280', marginLeft: 12 }}>
                friends &amp; others going
              </p>
            </div>
          </div>

          {/* ── UGC: Reactions ──────────────────────────────────────────── */}
          <div className="mb-6">
            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'white', fontWeight: 700, marginBottom: 12 }}>
              Reactions
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {REACTIONS.map((r) => (
                <motion.div key={r.emoji} whileTap={{ scale: 0.92 }} style={{ cursor: 'pointer' }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    paddingLeft: 12, paddingRight: 12, paddingTop: 8, paddingBottom: 8,
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}>
                    <span style={{ fontSize: 16 }}>{r.emoji}</span>
                    <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#9ca3af' }}>
                      {r.count.toLocaleString()}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ── UGC: Comments ───────────────────────────────────────────── */}
          <div className="mb-7">
            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'white', fontWeight: 700, marginBottom: 14 }}>
              From the Crowd
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {COMMENTS.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: 12 }}>
                  <img src={c.avatar} alt="" style={{
                    width: 36, height: 36, borderRadius: '50%',
                    objectFit: 'cover', flexShrink: 0,
                    border: `1.5px solid ${color}33`,
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: 'white', fontWeight: 700 }}>
                        {c.name}
                      </span>
                      <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#4b5563' }}>
                        {c.time}
                      </span>
                    </div>
                    <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: '#9ca3af', lineHeight: 1.55 }}>
                      {c.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Actions ─────────────────────────────────────────────────── */}
          <div style={{ display: 'flex', gap: 10 }}>
            <motion.button onClick={handleBasket} whileTap={{ scale: 0.97 }}
              style={{
                flex: 1, paddingTop: 14, paddingBottom: 14, borderRadius: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                cursor: 'pointer',
                background: inBasket
                  ? 'rgba(0,255,136,0.15)'
                  : cat ? `linear-gradient(135deg, ${cat.gradient[0]}, ${cat.gradient[1]})` : '#232323',
                border: inBasket ? '1px solid rgba(0,255,136,0.4)' : 'none',
              }}>
              {inBasket && <CheckCircle size={16} color="#00ff88" strokeWidth={2.5} />}
              <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, fontWeight: 700, color: inBasket ? '#00ff88' : '#000' }}>
                {inBasket ? 'In Your Plan' : 'Add to Plan'}
              </span>
            </motion.button>

            <motion.button whileTap={{ scale: 0.93 }}
              style={{ padding: 14, borderRadius: 16, cursor: 'pointer', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Navigation size={18} color="white" strokeWidth={2} />
            </motion.button>

            <motion.button whileTap={{ scale: 0.93 }}
              style={{ padding: 14, borderRadius: 16, cursor: 'pointer', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Share2 size={18} color="white" strokeWidth={2} />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

export function EventDetailSheet({ event, onClose }: EventDetailSheetProps) {
  return (
    <AnimatePresence>
      {event && <SheetContent key={event.id} event={event} onClose={onClose} />}
    </AnimatePresence>
  );
}
