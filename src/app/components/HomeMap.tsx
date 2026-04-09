/**
 * HomeMap — compact map section for the home page.
 *
 * Header icons (matching Figma design):
 *  – Avatar (circular photo)
 *  – Connect button  (3×3 dot-grid icon)
 *  – Basket button   (Figma basket path + red badge)
 *  – Tap In pill     (GPS target icon + label)
 *
 * Bottom of the map has a wide dark ellipse that creates the organic curved
 * border matching the WatchDialNav bezel style.
 */

import { useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, animate } from 'motion/react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import svgPaths from '../../imports/svg-t0yfj4jyxa';

const COLLAPSED_H = 200;
const AVATAR_SRC  = 'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200';

// ─── Inline icon components (matching Figma header design) ───────────────────

/** 3 × 3 dot-grid — the "connect / NFC" icon */
function ConnectIcon({ color = '#E4E4E4' }: { color?: string }) {
  const r = 1.9;
  const pts = [2.5, 8.5, 14.5];
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
      {pts.flatMap(cy => pts.map(cx => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={color} />
      )))}
    </svg>
  );
}

/** GPS target — concentric ring + dot */
function TapIcon({ color = 'white', size = 14 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="5.8" stroke={color} strokeWidth="1.3" strokeOpacity="0.65" />
      <circle cx="7" cy="7" r="2.6" fill={color} />
    </svg>
  );
}

/** Figma basket path */
function BasketIcon({ color = '#E4E4E4' }: { color?: string }) {
  return (
    <svg width="20" height="19" viewBox="0 0 25 24" fill="none">
      <path d={svgPaths.p1899740} fill={color} />
    </svg>
  );
}

// ─── Mock city map ────────────────────────────────────────────────────────────
const HOTSPOTS = [
  { x: 42, y: 38, r: 60, i: 0.55 },
  { x: 68, y: 62, r: 44, i: 0.4  },
  { x: 25, y: 70, r: 34, i: 0.32 },
  { x: 78, y: 25, r: 28, i: 0.28 },
  { x: 55, y: 48, r: 38, i: 0.38 },
];
const EVENT_PINS = [
  { x: 42, y: 44, color: '#FF6B35', emoji: '😂' },
  { x: 68, y: 60, color: '#00D4FF', emoji: '🎵' },
  { x: 25, y: 71, color: '#BB86FC', emoji: '🎨' },
  { x: 78, y: 28, color: '#00FF88', emoji: '⚡' },
  { x: 55, y: 54, color: '#FFB347', emoji: '🍜' },
];

function CityMap() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: '#070b10' }}>
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" style={{ opacity: 0.35 }}>
        <defs>
          <pattern id="hm-grid1" width="38" height="38" patternUnits="userSpaceOnUse">
            <path d="M38 0L0 0 0 38" fill="none" stroke="#1c2534" strokeWidth="0.5" />
          </pattern>
          <pattern id="hm-grid2" width="116" height="116" patternUnits="userSpaceOnUse">
            <path d="M116 0L0 0 0 116" fill="none" stroke="#243248" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hm-grid1)" />
        <rect width="100%" height="100%" fill="url(#hm-grid2)" />
        <line x1="0" y1="35%" x2="100%" y2="35%" stroke="#1e2d42" strokeWidth="2.5" />
        <line x1="0" y1="65%" x2="100%" y2="65%" stroke="#1a2538" strokeWidth="1.8" />
        <line x1="30%" y1="0" x2="30%" y2="100%" stroke="#1e2d42" strokeWidth="2.5" />
        <line x1="65%" y1="0" x2="65%" y2="100%" stroke="#1a2538" strokeWidth="1.8" />
        <line x1="0" y1="50%" x2="100%" y2="20%" stroke="#141e2c" strokeWidth="1.8" opacity="0.7" />
        <rect x="15%" y="55%" width="8%" height="12%" fill="#0a160a" rx="2" opacity="0.8" />
        <ellipse cx="82%" cy="80%" rx="11%" ry="7%" fill="#0a1c2a" opacity="0.6" />
      </svg>

      {HOTSPOTS.map((h, i) => (
        <div key={i} className="absolute pointer-events-none" style={{
          left: `${h.x}%`, top: `${h.y}%`,
          width: h.r * 2, height: h.r * 2,
          transform: 'translate(-50%,-50%)',
          background: `radial-gradient(circle, rgba(255,91,91,${h.i}) 0%, rgba(255,120,0,${h.i * 0.45}) 40%, transparent 72%)`,
          filter: 'blur(9px)',
        }} />
      ))}

      {EVENT_PINS.map((pin, i) => (
        <motion.div key={i} className="absolute"
          style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%,-50%)' }}
          animate={{ scale: [1, 1.18, 1], opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 2.8 + i * 0.4, repeat: Infinity, delay: i * 0.35 }}>
          <motion.div className="absolute rounded-full"
            style={{ inset: 0, border: `1px solid ${pin.color}`, transform: 'translate(-50%,-50%) translate(50%,50%)' }}
            animate={{ scale: [1, 2.6], opacity: [0.55, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.5 }} />
          <div className="relative flex items-center justify-center rounded-full"
            style={{ width: 26, height: 26, background: `linear-gradient(135deg, ${pin.color}cc, ${pin.color}55)`, border: `1px solid ${pin.color}`, fontSize: 11 }}>
            {pin.emoji}
          </div>
        </motion.div>
      ))}

      <motion.div className="absolute" style={{ left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }}
        animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 2.2, repeat: Infinity }}>
        <motion.div className="absolute rounded-full"
          style={{ background: 'rgba(59,130,246,0.3)', transform: 'scale(2.5)', inset: 0 }}
          animate={{ scale: [2.5, 4.2], opacity: [0.45, 0] }}
          transition={{ duration: 2.8, repeat: Infinity }} />
        <div className="w-3.5 h-3.5 rounded-full bg-blue-500 border-2 border-white shadow-lg shadow-blue-500/50" />
      </motion.div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export function HomeMap() {
  const navigate = useNavigate();
  const { basket, setBasketOpen, setNfcModalOpen } = useApp();

  const isDragging = useRef(false);
  const dragStartY = useRef(0);
  const heightMV   = useMotionValue(COLLAPSED_H);
  const springH    = useSpring(heightMV, { stiffness: 320, damping: 38 });

  const expand = useCallback(() => {
    animate(heightMV, typeof window !== 'undefined' ? window.innerHeight * 2 : 900, {
      type: 'spring', stiffness: 260, damping: 30,
    });
    setTimeout(() => navigate('/map'), 120);
  }, [heightMV, navigate]);

  const onDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    dragStartY.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const delta = e.clientY - dragStartY.current;
    if (delta > 0) heightMV.set(COLLAPSED_H + delta * 0.6);
  };
  const onUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    const delta = e.clientY - dragStartY.current;
    if (delta > 55) expand();
    else animate(heightMV, COLLAPSED_H, { type: 'spring', stiffness: 320, damping: 38 });
  };

  return (
    <motion.div
      className="relative flex-shrink-0 overflow-hidden touch-none"
      style={{ height: springH }}
    >
      <CityMap />

      {/* ── Bottom ellipse arc — organic curved border matching WatchDialNav style ── */}
      <div aria-hidden="true" style={{
        position:     'absolute',
        bottom:       -148,
        left:         '50%',
        transform:    'translateX(-50%)',
        width:        '145%',
        height:       200,
        borderRadius: '50%',
        background:   '#000',
        zIndex:       6,
        pointerEvents:'none',
      }} />

      {/* Soft gradient above the ellipse so the transition blends */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{
        height: 60, zIndex: 5,
        background: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, transparent 100%)',
      }} />

      {/* ── Header controls ──────────────────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-3 z-10">
        {/* Left: avatar · connect · basket */}
        <div className="flex items-center gap-2">

          {/* Avatar */}
          <motion.button onClick={() => navigate('/profile')}
            className="rounded-full overflow-hidden cursor-pointer flex-shrink-0"
            style={{ width: 44, height: 44, border: '1.5px solid rgba(255,200,200,0.3)', boxShadow: '0 0 10px rgba(0,0,0,0.5)' }}
            whileTap={{ scale: 0.9 }}>
            <img src={AVATAR_SRC} alt="Profile" className="w-full h-full object-cover" />
          </motion.button>

          {/* Connect / NFC — 3×3 dot grid icon */}
          <motion.button onClick={() => setNfcModalOpen(true)}
            className="flex items-center justify-center rounded-full cursor-pointer"
            style={{
              width: 44, height: 44,
              background: '#232323',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: 'inset 0px 4px 15px rgba(255,255,255,0.09)',
            }}
            whileTap={{ scale: 0.9 }}>
            <ConnectIcon />
          </motion.button>

          {/* Basket — always shows badge (0 when empty) */}
          <motion.button onClick={() => setBasketOpen(true)}
            className="relative flex items-center justify-center rounded-full cursor-pointer"
            style={{
              width: 44, height: 44,
              background: '#232323',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: 'inset 0px 4px 15px rgba(255,255,255,0.09)',
            }}
            whileTap={{ scale: 0.9 }}>
            <BasketIcon />
            <div className="absolute flex items-center justify-center rounded-full"
              style={{ width: 17, height: 17, top: -1, right: -1, background: '#ff5b5b', border: '1.5px solid #232323' }}>
              <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 9, fontWeight: 700, color: 'white', lineHeight: 1 }}>
                {basket.length}
              </span>
            </div>
          </motion.button>
        </div>

        {/* Right: Tap In pill */}
        <motion.button
          onClick={() => navigate('/map')}
          className="flex items-center gap-2 cursor-pointer"
          style={{
            background:   '#232323',
            border:       '1px solid rgba(255,255,255,0.15)',
            boxShadow:    'inset 0px 4px 10px rgba(255,255,255,0.12)',
            borderRadius: 61,
            paddingLeft:  16, paddingRight: 16,
            paddingTop:   10, paddingBottom: 10,
          }}
          whileTap={{ scale: 0.94 }}
        >
          <TapIcon />
          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, color: 'white', letterSpacing: '0.02em' }}>
            Tap In
          </span>
        </motion.button>
      </div>

      {/* ── Drag handle ─────────────────────────────────────────────────── */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-1.5 pb-3 z-20"
        style={{ paddingTop: 20 }}
        onPointerDown={onDown} onPointerMove={onMove}
        onPointerUp={onUp} onPointerCancel={onUp}>
        <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.38)', letterSpacing: '0.04em' }}>
          ↓ drag to Tap In
        </span>
        <div className="w-8 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.18)' }} />
      </div>
    </motion.div>
  );
}
