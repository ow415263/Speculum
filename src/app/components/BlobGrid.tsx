import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, animate } from 'motion/react';
import { useNavigate } from 'react-router';
import { categories } from '../data/mock';

// Pre-defined blob shapes for organic feel - each category gets a unique one
const BLOB_SHAPES_MORPHED = [
  '60% 40% 30% 70% / 60% 30% 70% 40%',
  '30% 60% 70% 40% / 50% 60% 30% 60%',
  '50% 60% 40% 50% / 40% 50% 60% 40%',
  '70% 30% 50% 50% / 30% 70% 40% 60%',
  '40% 70% 60% 30% / 70% 40% 50% 60%',
  '55% 45% 65% 35% / 45% 65% 35% 55%',
  '35% 65% 45% 55% / 65% 35% 55% 45%',
  '68% 32% 48% 52% / 38% 62% 42% 58%',
  '42% 58% 72% 28% / 52% 48% 68% 32%',
  '58% 42% 38% 62% / 62% 38% 58% 42%',
];

// Non-linear grid layout: [colSpan multiplier, rowSpan multiplier]
const GRID_LAYOUT = [
  // Row 0: 2 items
  [
    { categoryIndex: 0, w: 1.6, h: 160 }, // Comedy - wider
    { categoryIndex: 1, w: 1, h: 160 },   // Music
  ],
  // Row 1: 3 items
  [
    { categoryIndex: 2, w: 1, h: 120 },   // Sports
    { categoryIndex: 3, w: 1.4, h: 120 }, // Art - wider
    { categoryIndex: 4, w: 1, h: 120 },   // Food
  ],
  // Row 2: 2 items (wider)
  [
    { categoryIndex: 5, w: 1, h: 150 },   // Nightlife
    { categoryIndex: 6, w: 1.3, h: 150 }, // Fitness
  ],
  // Row 3: 3 items
  [
    { categoryIndex: 7, w: 1.2, h: 120 }, // Tech
    { categoryIndex: 8, w: 1, h: 120 },   // Fashion
    { categoryIndex: 9, w: 1, h: 120 },   // Gaming
  ],
];

function BlobCell({
  category,
  blobShape,
  isMorphed,
  delay,
  onClick,
}: {
  category: typeof categories[0];
  blobShape: string;
  isMorphed: boolean;
  delay: number;
  onClick: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  const startX = useRef(0);
  const startY = useRef(0);

  const handlePointerDown = (e: React.PointerEvent) => {
    setPressed(true);
    startX.current = e.clientX;
    startY.current = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setPressed(false);
    const dx = e.clientX - startX.current;
    const dy = e.clientY - startY.current;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 12) onClick(); // Only navigate if it was a tap, not a drag
  };

  return (
    <motion.div
      className="relative flex-shrink-0 cursor-pointer overflow-hidden"
      style={{ flexGrow: 1 }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setPressed(false)}
      animate={{ scale: pressed ? 0.93 : 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
    >
      <motion.div
        className="w-full h-full relative overflow-hidden"
        animate={{
          borderRadius: isMorphed ? blobShape : '20px',
        }}
        transition={{
          duration: isMorphed ? 0.8 : 0.5,
          delay: isMorphed ? delay : 0,
          type: 'spring',
          stiffness: 120,
          damping: 20,
        }}
        style={{
          background: `linear-gradient(135deg, ${category.gradient[0]}22, ${category.gradient[1]}44)`,
          border: `1px solid ${category.color}33`,
        }}
      >
        {/* Subtle glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 30% 30%, ${category.color}18, transparent 70%)`,
          }}
        />

        {/* Breathing animation overlay */}
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-inherit"
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 3 + delay, repeat: Infinity, delay }}
          style={{ background: `radial-gradient(circle at 70% 70%, ${category.color}0a, transparent 60%)` }}
        />

        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-start justify-end p-3.5">
          <motion.span
            className="mb-1 block"
            animate={{ scale: isMorphed ? [1, 1.1, 1] : 1 }}
            transition={{ duration: 0.6, delay }}
            style={{ fontSize: 24 }}
          >
            {category.emoji}
          </motion.span>
          <span
            style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontWeight: 700,
              fontSize: 14,
              color: 'rgba(255,255,255,0.92)',
              letterSpacing: '0.01em',
            }}
          >
            {category.label}
          </span>
          {isMorphed && (
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: delay + 0.3 }}
              style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 10,
                color: `${category.color}cc`,
                marginTop: 2,
              }}
            >
              {category.description.split(' ').slice(0, 4).join(' ')}...
            </motion.span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function BlobGrid({ isMorphed }: { isMorphed?: boolean }) {
  const navigate = useNavigate();
  const morphed = isMorphed ?? false;

  const panX = useMotionValue(0);
  const springPanX = useSpring(panX, { stiffness: 200, damping: 30 });
  const dragStartX = useRef(0);
  const isDragging = useRef(false);
  const startPanX = useRef(0);
  const GRID_WIDTH = 520; // wider than screen
  const SCREEN_W = 390;
  const MAX_PAN = 0;
  const MIN_PAN = -(GRID_WIDTH - SCREEN_W);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    startPanX.current = panX.get();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const delta = e.clientX - dragStartX.current;
    const newX = Math.max(MIN_PAN, Math.min(MAX_PAN, startPanX.current + delta));
    panX.set(newX);
  };

  const handlePointerUp = () => {
    isDragging.current = false;
    const cur = panX.get();
    const clamped = Math.max(MIN_PAN, Math.min(MAX_PAN, cur));
    animate(panX, clamped, { type: 'spring', stiffness: 250, damping: 35 });
  };

  return (
    <div
      className="flex-1 overflow-hidden relative cursor-grab active:cursor-grabbing select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <motion.div
        style={{ x: springPanX, width: GRID_WIDTH }}
        className="h-full flex flex-col gap-2 p-3"
      >
        {GRID_LAYOUT.map((row, rowIdx) => (
          <div key={rowIdx} className="flex gap-2" style={{ flex: `0 0 ${row[0].h}px` }}>
            {row.map((cell, cellIdx) => {
              const cat = categories[cell.categoryIndex];
              const blobIdx = cell.categoryIndex % BLOB_SHAPES_MORPHED.length;
              return (
                <div
                  key={cat.id}
                  style={{ flex: cell.w, height: cell.h }}
                >
                  <BlobCell
                    category={cat}
                    blobShape={BLOB_SHAPES_MORPHED[blobIdx]}
                    isMorphed={morphed}
                    delay={cellIdx * 0.08 + rowIdx * 0.05}
                    onClick={() => navigate(`/category/${cat.id}`)}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </motion.div>

      {/* Edge fade - right side shows there's more to scroll */}
      <div
        className="absolute top-0 right-0 bottom-0 pointer-events-none"
        style={{
          width: 60,
          background: 'linear-gradient(270deg, rgba(0,0,0,0.7) 0%, transparent 100%)',
        }}
      />
    </div>
  );
}