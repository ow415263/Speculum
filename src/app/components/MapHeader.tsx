import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useMotionValue, useSpring, animate } from 'motion/react';
import { MapPin, Navigation, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router';

const COLLAPSED_HEIGHT = 210;
const EXPANDED_HEIGHT = typeof window !== 'undefined' ? window.innerHeight : 900;

const HOTSPOTS = [
  { x: 42, y: 38, radius: 60, intensity: 0.6 },
  { x: 68, y: 62, radius: 45, intensity: 0.45 },
  { x: 25, y: 70, radius: 35, intensity: 0.35 },
  { x: 78, y: 25, radius: 28, intensity: 0.3 },
];

const EVENT_PINS = [
  { x: 42, y: 45, label: 'Comedy', color: '#FF6B35', emoji: '😂' },
  { x: 68, y: 60, label: 'Music', color: '#00D4FF', emoji: '🎵' },
  { x: 25, y: 72, label: 'Art', color: '#BB86FC', emoji: '🎨' },
  { x: 78, y: 28, label: 'Sports', color: '#00FF88', emoji: '⚡' },
  { x: 55, y: 55, label: 'Food', color: '#FFB347', emoji: '🍜' },
  { x: 33, y: 35, label: 'Night', color: '#C3A6FF', emoji: '🌙' },
];

function DarkCityMap({ expanded }: { expanded: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: '#0a0e14' }}>
      {/* Street grid */}
      <svg className="absolute inset-0 w-full h-full opacity-30" preserveAspectRatio="none">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e2633" strokeWidth="0.5"/>
          </pattern>
          <pattern id="grid2" width="120" height="120" patternUnits="userSpaceOnUse">
            <path d="M 120 0 L 0 0 0 120" fill="none" stroke="#253042" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <rect width="100%" height="100%" fill="url(#grid2)" />
        {/* Major roads */}
        <line x1="0" y1="35%" x2="100%" y2="35%" stroke="#1e2d42" strokeWidth="3"/>
        <line x1="0" y1="65%" x2="100%" y2="65%" stroke="#1e2d42" strokeWidth="2"/>
        <line x1="30%" y1="0" x2="30%" y2="100%" stroke="#1e2d42" strokeWidth="3"/>
        <line x1="65%" y1="0" x2="65%" y2="100%" stroke="#1e2d42" strokeWidth="2"/>
        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#1e2633" strokeWidth="1.5"/>
        {/* Diagonal */}
        <line x1="0" y1="50%" x2="100%" y2="20%" stroke="#1a2535" strokeWidth="2" opacity="0.6"/>
        {/* Parks */}
        <rect x="15%" y="55%" width="8%" height="12%" fill="#0d1a0d" rx="2" opacity="0.8"/>
        <rect x="70%" y="40%" width="12%" height="8%" fill="#0d1a0d" rx="2" opacity="0.7"/>
        {/* Buildings */}
        <rect x="32%" y="20%" width="4%" height="6%" fill="#111827" rx="1"/>
        <rect x="38%" y="22%" width="3%" height="5%" fill="#0f172a" rx="1"/>
        <rect x="55%" y="38%" width="5%" height="7%" fill="#111827" rx="1"/>
        {/* Water */}
        <ellipse cx="82%" cy="80%" rx="12%" ry="8%" fill="#0d1f2d" opacity="0.6"/>
      </svg>

      {/* Heatmap overlays */}
      {HOTSPOTS.map((h, i) => (
        <div
          key={i}
          className="absolute pointer-events-none"
          style={{
            left: `${h.x}%`,
            top: `${h.y}%`,
            width: h.radius * 2,
            height: h.radius * 2,
            transform: 'translate(-50%, -50%)',
            background: `radial-gradient(circle, rgba(255,91,91,${h.intensity}) 0%, rgba(255,140,0,${h.intensity * 0.5}) 40%, transparent 70%)`,
            filter: 'blur(8px)',
          }}
        />
      ))}

      {/* Event pins */}
      {EVENT_PINS.map((pin, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%, -50%)' }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2.5 + i * 0.4, repeat: Infinity, delay: i * 0.3 }}
        >
          {/* Pulse ring */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ border: `1px solid ${pin.color}`, transform: 'translate(-50%, -50%) translate(50%, 50%)' }}
            animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
          />
          <div
            className="relative flex items-center justify-center rounded-full shadow-lg"
            style={{
              width: expanded ? 36 : 28,
              height: expanded ? 36 : 28,
              background: `linear-gradient(135deg, ${pin.color}cc, ${pin.color}66)`,
              border: `1px solid ${pin.color}`,
              backdropFilter: 'blur(4px)',
              fontSize: expanded ? 16 : 12,
              transition: 'all 0.3s ease',
            }}
          >
            {pin.emoji}
          </div>
          {expanded && (
            <div
              className="absolute top-full left-1/2 mt-1 whitespace-nowrap px-2 py-0.5 rounded-full text-xs font-medium"
              style={{
                transform: 'translateX(-50%)',
                background: 'rgba(0,0,0,0.8)',
                border: `1px solid ${pin.color}44`,
                color: pin.color,
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 10,
              }}
            >
              {pin.label}
            </div>
          )}
        </motion.div>
      ))}

      {/* User location */}
      <motion.div
        className="absolute"
        style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="relative">
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ background: 'rgba(59, 130, 246, 0.3)', transform: 'scale(2.5)' }}
            animate={{ scale: [2.5, 4], opacity: [0.4, 0] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
          <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-lg shadow-blue-500/50" />
        </div>
      </motion.div>
    </div>
  );
}

export function MapHeader() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const dragStartY = useRef(0);
  const isDragging = useRef(false);
  const heightMV = useMotionValue(COLLAPSED_HEIGHT);
  const springHeight = useSpring(heightMV, { stiffness: 300, damping: 35 });

  // Hint animation state
  const [showHint, setShowHint] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 4000);
    return () => clearTimeout(t);
  }, []);

  const expand = useCallback(() => {
    setExpanded(true);
    animate(heightMV, EXPANDED_HEIGHT, { type: 'spring', stiffness: 280, damping: 32 });
    try { navigator.vibrate?.([15, 10, 25]); } catch (_) {}
  }, [heightMV]);

  const collapse = useCallback(() => {
    setExpanded(false);
    animate(heightMV, COLLAPSED_HEIGHT, { type: 'spring', stiffness: 300, damping: 35 });
    try { navigator.vibrate?.(10); } catch (_) {}
  }, [heightMV]);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    dragStartY.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const delta = e.clientY - dragStartY.current;
    const base = expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT;
    const newH = Math.max(COLLAPSED_HEIGHT, Math.min(EXPANDED_HEIGHT, base - delta));
    heightMV.set(newH);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    const delta = e.clientY - dragStartY.current;
    if (!expanded && delta < -60) {
      expand();
    } else if (expanded && delta > 80) {
      collapse();
    } else {
      animate(heightMV, expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT, {
        type: 'spring', stiffness: 300, damping: 35,
      });
    }
  };

  return (
    <motion.div
      className="relative overflow-hidden flex-shrink-0 touch-none"
      style={{ height: springHeight }}
    >
      <DarkCityMap expanded={expanded} />

      {/* Gradient overlay at bottom */}
      {!expanded && (
        <div
          className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{
            height: 80,
            background: 'linear-gradient(0deg, #000 0%, transparent 100%)',
          }}
        />
      )}

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-2 z-10">
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{ background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <Navigation size={10} color="#60a5fa" strokeWidth={2} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#e5e7eb' }}>
              Los Angeles, CA
            </span>
          </div>
        </div>

        <motion.button
          onTap={() => { if (expanded) { collapse(); } else { navigate('/map'); } }}
          className="flex items-center gap-2 px-4 py-2 rounded-full cursor-pointer"
          style={{
            background: '#232323',
            border: '1px solid rgba(255,255,255,0.15)',
            boxShadow: 'inset 0 2px 8px rgba(255,255,255,0.08)',
          }}
          whileTap={{ scale: 0.95 }}
        >
          <MapPin size={12} color="white" strokeWidth={2} />
          <span style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 13,
            color: 'white',
            letterSpacing: '0.02em',
          }}>
            Tap In
          </span>
        </motion.button>
      </div>

      {/* Hint text - fades in and out */}
      {!expanded && (
        <motion.div
          className="absolute bottom-12 left-0 right-0 flex flex-col items-center gap-1 pointer-events-none"
          animate={{ opacity: showHint ? [0, 1, 1, 0] : 0 }}
          transition={{ duration: 3, times: [0, 0.1, 0.8, 1] }}
        >
          <ChevronDown size={16} color="rgba(255,255,255,0.5)" />
          <span style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 11,
            color: 'rgba(255,255,255,0.5)',
            letterSpacing: '0.04em',
          }}>
            drag down to explore the map
          </span>
        </motion.div>
      )}

      {/* Drag handle */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 flex flex-col items-center pb-1 cursor-ns-resize z-20"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ paddingTop: 12 }}
      >
        <div className="w-10 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.25)' }} />
      </motion.div>

      {/* Close button when expanded */}
      {expanded && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onTap={collapse}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full cursor-pointer z-20"
          style={{
            background: 'rgba(0,0,0,0.85)',
            border: '1px solid rgba(255,255,255,0.2)',
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 14,
            color: 'white',
          }}
        >
          Close Map
        </motion.button>
      )}
    </motion.div>
  );
}