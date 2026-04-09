/**
 * HomeBlobs — pannable circular category grid
 *
 * Drag fix: each BlobCircle calls setPointerCapture on itself so it owns
 * ALL subsequent pointer events regardless of where the finger moves.
 * On pointermove it calls onPanDelta(dx) to update the shared panX value.
 * The container also handles drag on the empty canvas gaps between circles.
 * Both paths feed into the same panX MotionValue → no conflicts.
 */

import { useRef, useState, useLayoutEffect, useCallback } from 'react';
import { motion, useMotionValue, useSpring, animate } from 'motion/react';
import { useNavigate } from 'react-router';
import { categories } from '../data/mock';

const DARK_BG: Record<string, string> = {
  comedy: '#160404', music: '#031014', sports: '#031408', art: '#0e0316',
  food: '#140800', night: '#07021a', fitness: '#081400', tech: '#001414',
  fashion: '#1a0212', gaming: '#08021a',
};
const COUNTS: Record<string, string> = {
  comedy: '45+', music: '45+', sports: '20+', art: '30+',
  food: '30+', night: '100+', fitness: '20+', tech: '15+',
  fashion: '25+', gaming: '20+',
};

// Row 1 starts at y≥16 so 1.11× scale (≈8px upward) never clips at container top
const BASE_GRID = [
  { catIdx: 0, x: 4,    y: 20,  size: 132 },
  { catIdx: 1, x: 142,  y: 16,  size: 152 },
  { catIdx: 2, x: 300,  y: 20,  size: 132 },
  { catIdx: 3, x: 438,  y: 20,  size: 128 },
  { catIdx: 4, x: -24,  y: 164, size: 144 },
  { catIdx: 5, x: 126,  y: 164, size: 150 },
  { catIdx: 6, x: 282,  y: 164, size: 140 },
  { catIdx: 7, x: 428,  y: 164, size: 128 },
  { catIdx: 8, x: 4,    y: 310, size: 138 },
  { catIdx: 9, x: 148,  y: 312, size: 132 },
  { catIdx: 0, x: 286,  y: 310, size: 128 },
  { catIdx: 1, x: 420,  y: 312, size: 122 },
];
const BASE_BOTTOM   = 448;
const BASE_CANVAS_W = 548;
const ARC_CLEARANCE = 14;

// ─── Push physics ─────────────────────────────────────────────────────────────
type GridItem = { catIdx: number; x: number; y: number; size: number };
function getTransform(i: number, hoverIdx: number | null, grid: GridItem[]) {
  if (hoverIdx === null) return { scale: 1, tx: 0, ty: 0 };
  if (i === hoverIdx)   return { scale: 1.11, tx: 0, ty: 0 };
  const h  = grid[hoverIdx], it = grid[i];
  const dx = (it.x + it.size / 2) - (h.x + h.size / 2);
  const dy = (it.y + it.size / 2) - (h.y + h.size / 2);
  const dist      = Math.sqrt(dx * dx + dy * dy);
  const influence = (h.size + it.size) / 2 * 1.35;
  if (dist > influence) return { scale: 1, tx: 0, ty: 0 };
  const t = 1 - dist / influence, push = t * 7, nd = dist || 1;
  return { scale: 0.95, tx: (dx / nd) * push, ty: (dy / nd) * push };
}

// ─── BlobCircle ───────────────────────────────────────────────────────────────
interface BlobCircleProps {
  blobIdx:    number;
  catIdx:     number;
  size:       number;
  hoverIdx:   number | null;
  grid:       GridItem[];
  minPan:     number;
  maxPan:     number;
  getPanX:    () => number;
  onPanDelta: (dx: number) => void;
  onPanEnd:   () => void;
  onPressStart: () => void;
  onPressEnd:   () => void;
  onTap:        () => void;
}

function BlobCircle({
  blobIdx, catIdx, size, hoverIdx, grid,
  minPan, maxPan, getPanX, onPanDelta, onPanEnd,
  onPressStart, onPressEnd, onTap,
}: BlobCircleProps) {
  const cat   = categories[catIdx];
  const color = cat.color;
  const bg    = DARK_BG[cat.id] ?? '#0a0a0a';
  const count = COUNTS[cat.id] ?? '10+';
  const tf    = getTransform(blobIdx, hoverIdx, grid);

  const startX   = useRef(0);
  const lastX    = useRef(0);
  const moved    = useRef(false);
  const pressing = useRef(false);

  return (
    <motion.div
      style={{
        width: size, height: size, borderRadius: '50%',
        background: bg,
        border:    `2px solid ${color}`,
        boxShadow: `0 0 22px ${color}55, 0 0 7px ${color}33, inset 0 0 16px ${color}0a`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 2, cursor: 'grab', userSelect: 'none', touchAction: 'none',
        position: 'relative', overflow: 'hidden', flexShrink: 0,
      }}
      animate={{ scale: tf.scale, x: tf.tx, y: tf.ty }}
      transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.7 }}

      onPointerDown={(e) => {
        // Blob captures all subsequent events — this is what enables drag-through-circle
        e.stopPropagation();
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        pressing.current = true;
        moved.current    = false;
        startX.current   = e.clientX;
        lastX.current    = e.clientX;
        onPressStart();
        try { navigator.vibrate?.(12); } catch (_) {}
      }}

      onPointerMove={(e) => {
        if (!pressing.current) return;
        const totalDx = Math.abs(e.clientX - startX.current);

        if (totalDx > 6) {
          // It's a drag — update pan and suppress tap
          if (!moved.current) {
            moved.current = true;
            onPressEnd(); // release hover state immediately on drag start
          }
          const delta   = e.clientX - lastX.current;
          const current = getPanX();
          const next    = Math.max(minPan, Math.min(maxPan, current + delta));
          onPanDelta(next - current); // pass incremental delta
        }
        lastX.current = e.clientX;
      }}

      onPointerUp={() => {
        pressing.current = false;
        onPressEnd();
        if (!moved.current) {
          try { navigator.vibrate?.(20); } catch (_) {}
          onTap();
        } else {
          onPanEnd();
        }
      }}

      onPointerCancel={() => {
        pressing.current = false;
        onPressEnd();
        if (moved.current) onPanEnd();
      }}
    >
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '50%',
        background: `radial-gradient(circle at 35% 30%, ${color}20 0%, transparent 65%)`,
        pointerEvents: 'none',
      }} />
      <motion.div
        style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          background: `radial-gradient(circle at 65% 68%, ${color}15 0%, transparent 60%)`,
          pointerEvents: 'none',
        }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 4 + blobIdx * 0.28, repeat: Infinity }}
      />
      <span style={{
        fontFamily: 'Rethink Sans, sans-serif',
        fontSize:   size > 138 ? 16 : size > 118 ? 14 : 12,
        color: 'rgba(255,255,255,0.92)', textAlign: 'center', lineHeight: 1.15,
        position: 'relative', zIndex: 1, paddingLeft: 8, paddingRight: 8,
      }}>
        {cat.label}
      </span>
      <span style={{
        fontFamily: 'Rethink Sans, sans-serif',
        fontSize:   size > 138 ? 12 : 10,
        color: `${color}cc`, position: 'relative', zIndex: 1,
      }}>
        {count}
      </span>
    </motion.div>
  );
}

// ─── HomeBlobs ────────────────────────────────────────────────────────────────
export function HomeBlobs() {
  const navigate = useNavigate();

  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ h: 420, w: 390 });
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setDims({ h: el.clientHeight, w: el.clientWidth });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale  = Math.min(1.1, (dims.h - ARC_CLEARANCE) / BASE_BOTTOM);
  const grid   = BASE_GRID.map(item => ({
    catIdx: item.catIdx,
    x: Math.round(item.x    * scale),
    y: Math.round(item.y    * scale),
    size: Math.round(item.size * scale),
  }));
  const canvasW = Math.round(BASE_CANVAS_W * scale);
  const minPan  = Math.min(0, -(canvasW - dims.w));
  const maxPan  = 0;

  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const panX    = useMotionValue(0);
  const springX = useSpring(panX, { stiffness: 220, damping: 32 });

  // Shared pan helpers passed to both blobs and container
  const getPanX  = useCallback(() => panX.get(), [panX]);

  const applyPanDelta = useCallback((delta: number) => {
    panX.set(Math.max(minPan, Math.min(maxPan, panX.get() + delta)));
  }, [panX, minPan, maxPan]);

  const settlePan = useCallback(() => {
    animate(panX, Math.max(minPan, Math.min(maxPan, panX.get())), {
      type: 'spring', stiffness: 240, damping: 36,
    });
  }, [panX, minPan, maxPan]);

  // Container drag — fires only on empty canvas gaps (blobs stopPropagation)
  const cDragging = useRef(false);
  const cLastX    = useRef(0);
  const cStartX   = useRef(0);

  const onContainerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    cDragging.current = true;
    cLastX.current    = e.clientX;
    cStartX.current   = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onContainerMove = (e: React.PointerEvent) => {
    if (!cDragging.current) return;
    const delta = e.clientX - cLastX.current;
    applyPanDelta(delta);
    cLastX.current = e.clientX;
    if (Math.abs(e.clientX - cStartX.current) > 5) setHoverIdx(null);
  };
  const onContainerUp = () => { cDragging.current = false; settlePan(); };

  return (
    <div
      ref={containerRef}
      className="flex-1 relative overflow-hidden select-none"
      style={{ cursor: 'grab' }}
      onPointerDown={onContainerDown}
      onPointerMove={onContainerMove}
      onPointerUp={onContainerUp}
      onPointerCancel={onContainerUp}
    >
      <motion.div style={{ x: springX, width: canvasW, height: '100%', position: 'relative' }}>
        {grid.map((item, i) => (
          <div key={i} style={{
            position: 'absolute', left: item.x, top: item.y,
            width: item.size, height: item.size,
          }}>
            <BlobCircle
              blobIdx={i} catIdx={item.catIdx} size={item.size}
              hoverIdx={hoverIdx} grid={grid}
              minPan={minPan} maxPan={maxPan}
              getPanX={getPanX}
              onPanDelta={applyPanDelta}
              onPanEnd={settlePan}
              onPressStart={() => setHoverIdx(i)}
              onPressEnd={()   => setHoverIdx(null)}
              onTap={() => navigate(`/category/${categories[item.catIdx].id}`)}
            />
          </div>
        ))}
      </motion.div>

      {/* Edge fades */}
      <div style={{
        position: 'absolute', top: 0, left: 0, bottom: 0, width: 44,
        background: 'linear-gradient(90deg,rgba(0,0,0,0.9)0%,transparent 100%)',
        pointerEvents: 'none', zIndex: 10,
      }} />
      <div style={{
        position: 'absolute', top: 0, right: 0, bottom: 0, width: 60,
        background: 'linear-gradient(270deg,rgba(0,0,0,0.9)0%,transparent 100%)',
        pointerEvents: 'none', zIndex: 10,
      }} />
    </div>
  );
}
