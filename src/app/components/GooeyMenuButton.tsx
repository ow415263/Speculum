/**
 * GooeyMenuButton — spring-animated action button
 *
 * Goo filter removed per request (the merging artifact looked off).
 * Now each button is a self-contained dark-glass circle that springs
 * in/out cleanly, matching the Figma Unselected_menu / SelectedMenu aesthetic.
 *
 * Main button → uses the Figma SVG face (outer rect + inner blob)
 * Sub-buttons → appear below the main button, with matching dark border/blur
 * Labels      → pill labels to the right, fade in after buttons settle
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';

// ─── Geometry (all expands downward from main) ────────────────────────────────
const MAIN_SIZE = 52;
const SUB_SIZE  = 44;
const GAP1      = 14;   // main bottom → sub1 top
const GAP2      = 10;   // sub1 bottom → sub2 top
const CW        = 60;

const MAIN_LEFT = (CW - MAIN_SIZE) / 2;   //  4
const SUB_LEFT  = (CW - SUB_SIZE)  / 2;   //  8
const SUB1_TOP  = MAIN_SIZE + GAP1;        // 66
const SUB2_TOP  = SUB1_TOP + SUB_SIZE + GAP2; // 120

// Centre-Y for label alignment
const SUB1_CY   = SUB1_TOP + SUB_SIZE / 2;    // 88
const SUB2_CY   = SUB2_TOP + SUB_SIZE / 2;    // 142

// ─── Springs ──────────────────────────────────────────────────────────────────
const SP_MAIN = { type: 'spring' as const, stiffness: 380, damping: 26 };
const SP_SUB1 = { type: 'spring' as const, stiffness: 300, damping: 18, mass: 0.7 };
const SP_SUB2 = { type: 'spring' as const, stiffness: 260, damping: 16, mass: 0.75 };

// ─── Shared button reset ──────────────────────────────────────────────────────
const BTN: React.CSSProperties = {
  background: 'none',
  border: 'none',
  padding: 0,
  margin: 0,
  cursor: 'pointer',
  outline: 'none',
  WebkitTapHighlightColor: 'transparent',
  WebkitAppearance: 'none',
  touchAction: 'none',
  userSelect: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

// ─── Dark-glass circle (shared visual style for all buttons) ─────────────────
const GLASS: React.CSSProperties = {
  borderRadius: '50%',
  background: 'rgba(0,0,0,0.54)',
  border: '1px solid #464646',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
};

// ─── Main button face — matches Figma SVG exactly ────────────────────────────
function MainFace({ open }: { open: boolean }) {
  return (
    <svg
      width={MAIN_SIZE}
      height={MAIN_SIZE}
      viewBox="0 0 52 52"
      fill="none"
      style={{ display: 'block', pointerEvents: 'none' }}
    >
      <defs>
        {/* Drop shadow for outer circle */}
        <filter id="mb-outer" x="0" y="0" width="52" height="52" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="BackgroundImageFix"/>
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
          <feOffset dy="4"/><feGaussianBlur stdDeviation="2"/>
          <feComposite in2="hardAlpha" operator="out"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
          <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
        </filter>
        {/* Drop shadow + foreground blur for inner blob */}
        <filter id="mb-inner" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="BackgroundImageFix"/>
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
          <feOffset dy="4"/><feGaussianBlur stdDeviation="2"/>
          <feComposite in2="hardAlpha" operator="out"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
          <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
          <feGaussianBlur stdDeviation="2" result="effect2_foregroundBlur"/>
        </filter>
      </defs>

      {/* Outer circle — dark glass pill matching Figma exactly */}
      <g filter="url(#mb-outer)">
        <rect x="4" y="0" width="44" height="44" rx="22" fill="black" fillOpacity="0.54"/>
        <rect x="4.5" y="0.5" width="43" height="43" rx="21.5" stroke="#464646"/>
      </g>

      {/* Inner blob: large frosted (closed) ↔ small solid dot (open) */}
      <g filter="url(#mb-inner)">
        <motion.rect
          initial={{ x: 10, y: 6, width: 32, height: 32, rx: 16, fill: '#D1D1D1', fillOpacity: 0.54 }}
          animate={open
            ? { x: 18, y: 14, width: 16, height: 16, rx: 8,  fill: '#787878', fillOpacity: 1 }
            : { x: 10, y:  6, width: 32, height: 32, rx: 16, fill: '#D1D1D1', fillOpacity: 0.54 }
          }
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        />
      </g>
    </svg>
  );
}

// ─── Floating label pill ──────────────────────────────────────────────────────
function Label({ text, delay, onClick }: { text: string; delay: number; onClick?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ delay, duration: 0.2, ease: 'easeOut' }}
      onClick={onClick}
      style={{
        fontFamily: 'Rethink Sans, sans-serif',
        fontSize: 13,
        color: 'rgba(255,255,255,0.88)',
        background: 'rgba(0,0,0,0.72)',
        borderRadius: 999,
        padding: '5px 13px',
        border: '1px solid #464646',
        backdropFilter: 'blur(16px)',
        whiteSpace: 'nowrap',
        boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
        pointerEvents: onClick ? 'auto' : 'none',
        display: 'inline-block',
        cursor: onClick ? 'pointer' : 'default',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {text}
    </motion.div>
  );
}

// ─── GooeyMenuButton ──────────────────────────────────────────────────────────
export function GooeyMenuButton() {
  const navigate = useNavigate();
  const { setAddFriendsOpen } = useApp();
  const [open, setOpen] = useState(false);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    try { navigator.vibrate?.(next ? 20 : 10); } catch (_) {}
  };

  const goFriends = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(false);
    try { navigator.vibrate?.(14); } catch (_) {}
    setAddFriendsOpen(true);
  };

  const goCategories = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(false);
    try { navigator.vibrate?.(14); } catch (_) {}
    navigate('/configure');
  };

  return (
    // Container — fixed width, overflow visible so labels extend right
    // pointer-events: none so the invisible area below main (when collapsed) is click-through
    <div
      style={{
        position: 'relative',
        width: CW,
        height: MAIN_SIZE, // visual footprint = just the main button height
        userSelect: 'none',
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      {/* ── Main button ──────────────────────────────────────────────────── */}
      <motion.button
        onClick={toggle}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        style={{
          ...BTN,
          position: 'absolute',
          left: MAIN_LEFT,
          top: 0,
          width: MAIN_SIZE,
          height: MAIN_SIZE,
          pointerEvents: 'auto',
        }}
        animate={{ scale: open ? 0.95 : 1 }}
        transition={SP_MAIN}
        whileTap={{ scale: 0.88 }}
      >
        <MainFace open={open} />
      </motion.button>

      {/* ── Sub1 — Add Friends ───────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.button
            key="sub1"
            aria-label="Add Friends"
            onClick={goFriends}
            style={{
              ...BTN,
              ...GLASS,
              position: 'absolute',
              left: SUB_LEFT,
              top: SUB1_TOP,
              width: SUB_SIZE,
              height: SUB_SIZE,
              pointerEvents: 'auto',
            }}
            initial={{ y: -(SUB1_TOP + SUB_SIZE), scale: 0.1, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -(SUB1_TOP + SUB_SIZE), scale: 0.1, opacity: 0 }}
            transition={SP_SUB1}
            whileTap={{ scale: 0.88 }}
          >
            {/* Person + icon */}
            <svg width="20" height="18" viewBox="0 0 20 18" fill="none" style={{ pointerEvents: 'none' }}>
              <circle cx="7.5" cy="5" r="3.4"
                stroke="rgba(255,255,255,0.82)" strokeWidth="1.5" />
              <path d="M1 17c0-3.6 2.9-6.5 6.5-6.5S14 13.4 14 17"
                stroke="rgba(255,255,255,0.82)" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="17" y1="5.5" x2="17" y2="12.5"
                stroke="rgba(255,255,255,0.82)" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="13.5" y1="9" x2="20.5" y2="9"
                stroke="rgba(255,255,255,0.82)" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Sub2 — Browse Categories ─────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.button
            key="sub2"
            aria-label="Browse Categories"
            onClick={goCategories}
            style={{
              ...BTN,
              ...GLASS,
              position: 'absolute',
              left: SUB_LEFT,
              top: SUB2_TOP,
              width: SUB_SIZE,
              height: SUB_SIZE,
              pointerEvents: 'auto',
            }}
            initial={{ y: -(SUB2_TOP + SUB_SIZE), scale: 0.1, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -(SUB2_TOP + SUB_SIZE), scale: 0.1, opacity: 0 }}
            transition={{ ...SP_SUB2, delay: open ? 0.05 : 0 }}
            whileTap={{ scale: 0.88 }}
          >
            {/* 3×3 dot grid */}
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none" style={{ pointerEvents: 'none' }}>
              {([3, 8.5, 14] as number[]).flatMap(cy =>
                ([3, 8.5, 14] as number[]).map(cx => (
                  <rect key={`${cx}-${cy}`}
                    x={cx - 2} y={cy - 2} width="4" height="4" rx="1"
                    fill="rgba(255,255,255,0.82)"
                  />
                ))
              )}
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Floating labels ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <>
            <div
              key="lbl1"
              style={{
                position: 'absolute',
                top: SUB1_CY - 14,
                left: CW + 10,
                pointerEvents: 'auto',
              }}
            >
              <Label text="Add Friends" delay={0.12} onClick={goFriends} />
            </div>
            <div
              key="lbl2"
              style={{
                position: 'absolute',
                top: SUB2_CY - 14,
                left: CW + 10,
                pointerEvents: 'auto',
              }}
            >
              <Label text="Browse Categories" delay={0.20} onClick={goCategories} />
            </div>
          </>
        )}
      </AnimatePresence>

      {/* ── Tap-outside dismiss (full-screen invisible overlay) ───────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="dismiss"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: -1,
              pointerEvents: 'auto',
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}