/**
 * WatchDialNav — infinite-loop watch-dial navigation
 *
 * Architecture: a single `dialPos` MotionValue drives ALL item transforms
 * via useTransform. It lives in unbounded space (4→5→6… or 4→3→2…) so
 * wrap-arounds are just continued animation — never a teleport snap.
 *
 * getDist(index, dialPos) maps each item to its shortest-arc distance from
 * the dial center, giving smooth positions across the 0↔4 boundary.
 */

import { useRef, useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type MotionValue,
} from 'motion/react';
import { useNavigate, useLocation } from 'react-router';
import svgPaths from '../../imports/svg-t0yfj4jyxa';
import { useApp } from '../context/AppContext';

// ─── Figma SVG icons ──────────────────────────────────────────────────────────

function IconArtifacts({ color }: { color: string }) {
  return (
    <svg width="13" height="16" viewBox="0 0 12.9034 16" fill="none">
      <path d={svgPaths.p13b14900} fill={color} />
    </svg>
  );
}
function IconFriends({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 17.8312 18" fill="none">
      <path d={svgPaths.p3062cb00} fill={color} />
    </svg>
  );
}
function IconHome({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 19.9302 20" fill="none" style={{ transform: 'scaleX(-1)' }}>
      <path d={svgPaths.p2515d980} fill={color} />
      <path d={svgPaths.p32fec000} fill={color} />
      <path d={svgPaths.p1b45ff00} fill={color} />
      <path d={svgPaths.p385cfd00} fill={color} />
    </svg>
  );
}
function IconHost({ color }: { color: string }) {
  return (
    <svg width="14" height="18" viewBox="0 0 13.5715 18.0002" fill="none">
      <path d={svgPaths.p24839b50} fill={color} />
      <path d={svgPaths.p1baf0600} fill={color} />
      <path d={svgPaths.p23011200} fill={color} />
    </svg>
  );
}
function IconBasket({ color }: { color: string }) {
  return (
    <svg width="22" height="21" viewBox="0 0 25 24" fill="none">
      <path d={svgPaths.p1899740} fill={color} />
    </svg>
  );
}
function NavIcon({ id, color }: { id: string; color: string }) {
  switch (id) {
    case 'artifacts': return <IconArtifacts color={color} />;
    case 'friends':   return <IconFriends   color={color} />;
    case 'home':      return <IconHome      color={color} />;
    case 'host':      return <IconHost      color={color} />;
    case 'basket':    return <IconBasket    color={color} />;
    default:          return null;
  }
}

// ─── Constants ────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: 'artifacts', label: 'Artifacts', path: '/artifacts' },
  { id: 'friends',   label: 'Friends',   path: '/friends'   },
  { id: 'home',      label: 'Home',      path: '/'          },
  { id: 'host',      label: 'Host',      path: '/host'      },
  { id: 'basket',    label: 'Plan',      path: '/basket'    },
] as const;

const N        = NAV_ITEMS.length; // 5
const ITEM_W   = 68;   // px  — bounding box width per item
const SPACING  = 72;   // px  — center-to-center x spacing per slot
const ARC_DROP = 3.2;  // px  — y drop per dist² (arc curvature)

const SPRING = {
  type:      'spring' as const,
  stiffness: 340,
  damping:   32,
  mass:      0.85,
};

// ─── Math helpers ─────────────────────────────────────────────────────────────

/**
 * Shortest-arc distance of `index` from `dialPos` in a circle of N items.
 * Always returns a value in (−N/2, N/2].
 * Works for non-integer dialPos (during animation).
 */
function getDist(index: number, dialPos: number): number {
  const raw = index - dialPos;
  return raw - Math.round(raw / N) * N;
}

/**
 * Integer delta (shortest arc) to add to `targetInt` (unbounded) to reach
 * `toIdx` (0-based logical index).
 */
function shortestDelta(targetInt: number, toIdx: number): number {
  const currentLogical = ((targetInt % N) + N) % N;
  let delta = toIdx - currentLogical;
  if (delta >  N / 2) delta -= N;
  if (delta < -N / 2) delta += N;
  return delta;
}

function haptic(ms = 10) {
  try { navigator.vibrate?.(ms); } catch (_) { /* noop */ }
}

// ─── NavItem sub-component ────────────────────────────────────────────────────
// Isolated so it can legally call useTransform (hook) per item.

interface NavItemProps {
  index:       number;
  item:        (typeof NAV_ITEMS)[number];
  dialPos:     MotionValue<number>;
  isActive:    boolean;
  basketCount: number;
  onTap:       () => void;
}

function NavItem({ index, item, dialPos, isActive, basketCount, onTap }: NavItemProps) {
  // Derive every visual property from the shared dialPos MotionValue
  const xMV = useTransform(dialPos, p => getDist(index, p) * SPACING);

  const yMV = useTransform(dialPos, p => {
    const d = Math.abs(getDist(index, p));
    return d * d * ARC_DROP;
  });

  const rotateMV = useTransform(dialPos, () => 0);

  // Scale: 1.0 at center → 0.88 at ±1 → 0.76 at ±2 (continuous interpolation)
  const scaleMV = useTransform(dialPos, p => {
    const d = Math.abs(getDist(index, p));
    return Math.max(0.62, 1.0 - d * 0.12);
  });

  // Opacity: 1.0 → 0.72 → 0.44 (boosted vs before)
  const opacityMV = useTransform(dialPos, p => {
    const d = Math.abs(getDist(index, p));
    return Math.max(0.18, 1.0 - d * 0.28);
  });

  const iconColor  = isActive ? 'rgba(240,240,240,1)' : 'rgba(210,210,210,0.88)';
  const labelColor = isActive ? '#ffffff'             : 'rgba(255,255,255,0.45)';

  return (
    <motion.div
      style={{
        position:   'absolute',
        top:        2,
        left:       `calc(50% - ${ITEM_W / 2}px)`,
        width:      ITEM_W,
        zIndex:     isActive ? 20 : 10,
        cursor:     'pointer',
        userSelect: 'none',
        touchAction:'none',
        x:          xMV,
        y:          yMV,
        rotate:     rotateMV,
        scale:      scaleMV,
        opacity:    opacityMV,
      }}
      onPointerDown={(e) => { e.stopPropagation(); onTap(); }}
    >
      {/* Frosted-glass pill — only visible when active */}
      <motion.div
        animate={{
          backgroundColor: isActive ? 'rgba(60,60,60,0.22)' : 'rgba(60,60,60,0)',
          borderColor:     isActive ? 'rgba(72,72,72,1)'    : 'rgba(72,72,72,0)',
          boxShadow: isActive
            ? 'inset 0px 4px 10px rgba(255,255,255,0.28)'
            : 'inset 0px 0px 0px rgba(255,255,255,0)',
        }}
        style={{
          display:        'flex',
          flexDirection:  'column',
          alignItems:     'center',
          justifyContent: 'center',
          gap:            4,
          padding:        '8px 16px',
          borderRadius:   52,
          border:         '1px solid rgba(72,72,72,0)',
        }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
      >
        {/* Icon */}
        <div style={{ position: 'relative' }}>
          <NavIcon id={item.id} color={iconColor} />

          {/* Basket badge */}
          {item.id === 'basket' && basketCount > 0 && (
            <div style={{
              position:       'absolute',
              top:            -4,
              right:          -5,
              width:          14,
              height:         14,
              borderRadius:   '50%',
              background:     '#ff5b5b',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
            }}>
              <span style={{
                fontSize:   8,
                fontFamily: 'Rethink Sans, sans-serif',
                fontWeight: 700,
                color:      'white',
                lineHeight: 1,
              }}>
                {basketCount}
              </span>
            </div>
          )}
        </div>

        {/* Label — always rendered, styled by active state */}
        <span style={{
          display:       'block',
          fontSize:      isActive ? 11 : 9.5,
          fontFamily:    'Rethink Sans, sans-serif',
          fontWeight:    isActive ? 700 : 400,
          color:         labelColor,
          letterSpacing: '0.02em',
          whiteSpace:    'nowrap',
          lineHeight:    1,
          height:        12,
          transition:    'color 0.18s, font-size 0.18s',
        }}>
          {item.label}
        </span>
      </motion.div>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function WatchDialNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { basket, setBasketOpen, activeNav, setActiveNav } = useApp();

  // Continuous, unbounded dial position.
  // Integer values = logical indices. Can go 4→5→6 (wrapping 4→0→1) or 0→-1 (0→4).
  const dialPos  = useMotionValue(activeNav);

  // Tracks the integer "dial target" in unbounded space (never mod'd)
  const targetInt = useRef(activeNav);

  // ── Core navigation function ──────────────────────────────────────────────
  const goTo = useRef((toIdx: number) => {
    const delta = shortestDelta(targetInt.current, toIdx);
    targetInt.current += delta;
    animate(dialPos, targetInt.current, SPRING);
    setActiveNav(toIdx);
  });
  // Keep ref stable but always call latest setActiveNav
  goTo.current = (toIdx: number) => {
    const delta = shortestDelta(targetInt.current, toIdx);
    targetInt.current += delta;
    animate(dialPos, targetInt.current, SPRING);
    setActiveNav(toIdx);
  };

  // ── Route sync (external navigation) ────────────────────────────────────
  useEffect(() => {
    const idx = NAV_ITEMS.findIndex(
      (item) =>
        item.path === location.pathname ||
        (location.pathname.startsWith('/category') && item.id === 'home'),
    );
    const currentTarget = ((targetInt.current % N) + N) % N;
    if (idx !== -1 && idx !== currentTarget) {
      goTo.current(idx);
    }
  }, [location.pathname]);

  // ── Drag / crown-spin ────────────────────────────────────────────────────
  const isDragging  = useRef(false);
  const dragStartX  = useRef(0);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const delta = e.clientX - dragStartX.current;
    // Advance one notch per SPACING*0.38 px of drag
    if (Math.abs(delta) > SPACING * 0.38) {
      const dir          = delta > 0 ? -1 : 1;
      const nextInt      = targetInt.current + dir;
      const nextLogical  = ((nextInt % N) + N) % N;
      targetInt.current  = nextInt;
      animate(dialPos, targetInt.current, SPRING);
      setActiveNav(nextLogical);
      haptic(12);
      dragStartX.current = e.clientX;
    }
  };

  const onUp = () => {
    isDragging.current = false;
  };

  // ── Tap handler (per item) ───────────────────────────────────────────────
  const onTap = (index: number) => () => {
    haptic(15);
    goTo.current(index);
    const item = NAV_ITEMS[index];
    if (item.id === 'basket') setBasketOpen(true);
    else navigate(item.path);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      style={{ position: 'relative', height: 82, overflow: 'visible' }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {/* ── Watch-bezel ellipse ──────────────────────────────────────────────
          Large ellipse anchored so only its top arc shows, giving the
          "watch crown" look. Pulled up so there's minimal gap above icons. */}
      <div
        aria-hidden="true"
        style={{
          position:      'absolute',
          left:          '50%',
          transform:     'translateX(-50%)',
          bottom:        -326,
          width:         780,
          height:        420,
          borderRadius:  '50%',
          background:    'rgba(6,6,6,0.20)',
          backdropFilter:'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border:        '0.5px solid rgba(45,45,45,0.6)',
          pointerEvents: 'none',
          zIndex:        0,
        }}
      />

      {/* ── Subtle center glow ───────────────────────────────────────────── */}
      <div
        aria-hidden="true"
        style={{
          position:      'absolute',
          left:          '50%',
          transform:     'translateX(-50%)',
          top:           -10,
          width:         96,
          height:        96,
          borderRadius:  '50%',
          background:    'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex:        2,
        }}
      />

      {/* ── Nav items (each derived from shared dialPos MotionValue) ─────── */}
      {NAV_ITEMS.map((item, index) => (
        <NavItem
          key={item.id}
          index={index}
          item={item}
          dialPos={dialPos}
          isActive={index === activeNav}
          basketCount={basket.length}
          onTap={onTap(index)}
        />
      ))}
    </div>
  );
}