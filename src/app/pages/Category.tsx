/**
 * Category — Solid bubble canvas (v12)
 *
 * New in v12:
 *   1. SVG path morphing into Figma-esque oversized shapes on selection.
 *      All 8 paths share identical M + 4×C + Z structure — Motion interpolates
 *      every coordinate independently with a springy, elastic feel.
 *   2. Shapes are LARGER than the bubble — they overflow the bubble div via
 *      SVG overflow:visible and push neighbours aside through ongoing physics.
 *   3. Expansion physics — selectedIdxRef drives per-frame repulsion with an
 *      effective radius of 1.65× the original bubble radius. Neighbours spring
 *      away smoothly and return when deselected.
 *   4. No clip-path — shapes are unrestricted. Selected bubble is at z-index 20
 *      so its expanded form renders above neighbours.
 *   5. Mini card Plus button adds to basket.
 */

import {
  useState, useRef, useEffect, useLayoutEffect,
  useCallback, useMemo,
} from 'react';
import { useParams, useNavigate } from 'react-router';
import {
  motion, AnimatePresence,
  useMotionValue, useTransform,
  animate as motionAnimate,
} from 'motion/react';
import {
  ChevronLeft,
  Plus, Check, CheckCircle,
  MapPin, Users, Share2, Navigation,
} from 'lucide-react';
import { getCategoryById, getEventsByCategory } from '../data/mock';
import { useApp } from '../context/AppContext';
import type { Event, Category } from '../data/mock';

// ─── Seeded RNG ───────────────────────────────────────────────────────────────
function strHash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0;
  return h;
}
function seeded(n: number): number {
  const x = Math.sin(n + 1) * 43758.5453123;
  return x - Math.floor(x);
}

// ─── Canvas ───────────────────────────────────────────────────────────────────
const CANVAS_W    = 980;
const CANVAS_H    = 980;
const CX          = CANVAS_W / 2;
const CY          = CANVAS_H / 2;
const MAX_BUBBLES = 16;

function getR(attendees: number): number {
  if (attendees > 400) return 78;
  if (attendees > 120) return 70;
  return 60;
}

// ─── Colour helpers ───────────────────────────────────────────────────────────
function lerpHex(h1: string, h2: string, t: number): string {
  const p = (h: string): [number, number, number] => {
    const n = parseInt(h.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = p(h1), [r2, g2, b2] = p(h2);
  return `rgb(${Math.round(r1+(r2-r1)*t)},${Math.round(g1+(g2-g1)*t)},${Math.round(b1+(b2-b1)*t)})`;
}
function tint(hex: string, amt: number): string {
  const n = parseInt(hex.replace('#',''), 16);
  const r=(n>>16)&255, g=(n>>8)&255, b=n&255;
  return amt >= 0
    ? `rgb(${Math.round(r+(255-r)*amt)},${Math.round(g+(255-g)*amt)},${Math.round(b+(255-b)*amt)})`
    : `rgb(${Math.round(r*(1+amt))},${Math.round(g*(1+amt))},${Math.round(b*(1+amt))})`;
}
function textOn(col: string): string {
  let r=0,g=0,b=0;
  if (col.startsWith('#')) {
    const n=parseInt(col.replace('#',''),16); r=(n>>16)&255; g=(n>>8)&255; b=n&255;
  } else { const m=col.match(/\d+/g)??[]; r=+m[0]; g=+m[1]; b=+m[2]; }
  return 0.2126*(r/255)+0.7152*(g/255)+0.0722*(b/255) > 0.30
    ? 'rgba(0,0,0,0.82)' : 'rgba(255,255,255,0.95)';
}
function makePalette(cat: Category): string[] {
  return [
    cat.gradient[0],
    lerpHex(cat.gradient[0], cat.gradient[1], 0.18),
    lerpHex(cat.gradient[0], cat.gradient[1], 0.36),
    lerpHex(cat.gradient[0], cat.gradient[1], 0.54),
    lerpHex(cat.gradient[0], cat.gradient[1], 0.72),
    cat.gradient[1],
    tint(cat.gradient[0], 0.26),
  ];
}

// ─── SVG morphing paths ───────────────────────────────────────────────────────
/**
 * All 8 paths use IDENTICAL structure: M + 4×C + Z on a 100×100 viewBox.
 * The shapes intentionally overflow the 0-100 bounds — coordinates reaching
 * as far as -32 / 132 — so the rendered shape is ~1.5-1.8× the base circle.
 * SVG overflow:visible lets it bleed outside the bubble div, and the physics
 * repulsion pushes neighbours away to make room.
 *
 * Topological contract:
 *   • All paths start at the topmost point and wind clockwise.
 *   • Anchor 1 = top, Anchor 2 = right, Anchor 3 = bottom, Anchor 4 = left.
 *   This keeps the interpolation visually coherent (no knots or flips).
 */
const CIRCLE_PATH =
  'M 50,0 C 77.6,0 100,22.4 100,50 C 100,77.6 77.6,100 50,100 C 22.4,100 0,77.6 0,50 C 0,22.4 22.4,0 50,0 Z';

const MORPH_SHAPES: string[] = [
  // 0 — Squircle  (aggressively rounded square, fills corners)
  'M 50,-30 C 102,-30 130,-2 130,50 C 130,102 102,130 50,130 C -2,130 -30,102 -30,50 C -30,-2 -2,-30 50,-30 Z',

  // 1 — 4-pointed star  (concave sides between sharp cardinal tips)
  'M 50,-30 C 57,24 76,43 130,50 C 76,57 57,76 50,130 C 43,76 24,57 -30,50 C 24,43 43,24 50,-30 Z',

  // 2 — Wide horizontal pill  (landscape, ~1.7× wider than tall)
  'M 50,12 C 106,12 134,29 134,50 C 134,71 106,88 50,88 C -6,88 -34,71 -34,50 C -34,29 -6,12 50,12 Z',

  // 3 — Rounded upward triangle  (pointed apex, wide flat base)
  'M 50,-30 C 92,-16 132,54 130,104 C 129,128 -29,128 -30,104 C -32,54 8,-16 50,-30 Z',

  // 4 — Organic blob  (shifted, gently asymmetric — feels hand-drawn)
  'M 68,-24 C 114,-16 132,30 128,74 C 124,112 88,132 50,128 C 12,124 -24,98 -22,56 C -20,14 20,-32 68,-24 Z',

  // 5 — Shield  (round top, cusped sharp point at bottom)
  'M 50,-30 C 98,-30 130,4 130,52 C 130,98 50,130 50,130 C 50,130 -30,98 -30,52 C -30,4 2,-30 50,-30 Z',

  // 6 — Diamond  (tight rotated square — sharp cardinal tips, flat sides)
  'M 50,-30 C 55,-30 130,45 130,50 C 130,55 55,130 50,130 C 45,130 -30,55 -30,50 C -30,45 45,-30 50,-30 Z',
];

// ─── Force-directed circle packing ───────────────────────────────────────────
function packBubbles(n: number, radii: number[], seed: number) {
  if (n === 0) return [] as { x: number; y: number }[];
  const avgR = radii.reduce((a, b) => a + b, 0) / n;
  const step = avgR * 2.06, rowStp = step * 0.866;
  const rowCounts = [4, 3, 4, 3, 2];
  const pos: { x: number; y: number }[] = [];
  let filled = 0;
  for (let r = 0; r < rowCounts.length && filled < n; r++) {
    const count = Math.min(rowCounts[r], n - filled);
    const yOff  = (r - 2) * rowStp;
    for (let c = 0; c < count; c++) {
      pos.push({ x: CX + (c - (rowCounts[r]-1)/2)*step, y: CY + yOff });
      filled++;
    }
  }
  while (pos.length < n) pos.push({ x: CX, y: CY });
  for (let i = 0; i < n; i++) {
    pos[i].x += (seeded(seed+i*7)-0.5)*10;
    pos[i].y += (seeded(seed+i*13)-0.5)*10;
  }
  const vel = Array.from({ length: n }, () => ({ vx: 0, vy: 0 }));
  for (let iter = 0; iter < 360; iter++) {
    const damp = Math.max(0.76, 0.95 - iter*0.0012);
    for (let i = 0; i < n; i++) {
      let fx = 0, fy = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dx = pos[i].x-pos[j].x, dy = pos[i].y-pos[j].y;
        const dist = Math.hypot(dx,dy)||0.001, minD = radii[i]+radii[j];
        if (dist < minD) {
          const ov = minD-dist; fx += (dx/dist)*ov*0.52; fy += (dy/dist)*ov*0.52;
        } else if (dist < minD+18) {
          const gap = dist-minD; fx -= (dx/dist)*gap*0.022; fy -= (dy/dist)*gap*0.022;
        }
      }
      fx += (CX-pos[i].x)*0.009; fy += (CY-pos[i].y)*0.009;
      vel[i].vx = (vel[i].vx+fx)*damp; vel[i].vy = (vel[i].vy+fy)*damp;
    }
    for (let i = 0; i < n; i++) { pos[i].x += vel[i].vx; pos[i].y += vel[i].vy; }
  }
  return pos;
}

// ─── Scatter item ─────────────────────────────────────────────────────────────
interface ScatterItem {
  dx: number; dy: number; vx: number; vy: number; intro: boolean; delay: number;
}

// ─── UGC mock ─────────────────────────────────────────────────────────────────
const AVATARS = [
  'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
  'https://images.unsplash.com/photo-1641903806973-17eaf2d2634f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
  'https://images.unsplash.com/photo-1696136543834-8e0e90cea1ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
  'https://images.unsplash.com/photo-1596649300028-340ad0ec6146?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80',
];
const REACTIONS = [{emoji:'🔥',count:234},{emoji:'😭',count:189},{emoji:'💀',count:97},{emoji:'✨',count:312}];
const COMMENTS = [
  {name:'Jordan P.',avatar:AVATARS[1],text:'Went last month — the energy was absolutely unreal.',time:'2h ago'},
  {name:'Sam T.',avatar:AVATARS[2],text:'Bringing the whole squad. Who else is going??? 👀',time:'5h ago'},
  {name:'Alex M.',avatar:AVATARS[3],text:'Already got my ticket. This is THE one fr.',time:'1d ago'},
];

// ─── SolidBubble ─────────────────────────────────────────────────────────────
/**
 * Flat solid bubble that morphs into a Figma-esque oversized shape on selection.
 *
 * The SVG has overflow:visible so the expanded shape spills outside the bubble
 * div. The outer div has zIndex:20 when selected so it renders above neighbours.
 * There is NO clip-path — the full shape is visible and the physics loop
 * pushes neighbours out of the way.
 */
interface SolidBubbleProps {
  event:      Event;
  index:      number;
  r:          number;
  slot:       { x: number; y: number };
  fill:       string;
  shapeIdx:   number;
  selected:   boolean;
  onRegister: (i: number, el: HTMLDivElement | null) => void;
}

function SolidBubble({ event, index, r, slot, fill, shapeIdx, selected, onRegister }: SolidBubbleProps) {
  const divRef    = useRef<HTMLDivElement>(null);
  const fs        = r > 74 ? 14 : r > 62 ? 13 : 11;
  const txtCol    = textOn(fill);
  const shapePath = MORPH_SHAPES[shapeIdx % MORPH_SHAPES.length];

  useLayoutEffect(() => {
    const el = divRef.current;
    if (el) { el.style.left = `${slot.x - r}px`; el.style.top = `${slot.y - r}px`; }
    onRegister(index, el ?? null);
    return () => onRegister(index, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={divRef}
      style={{
        position: 'absolute',
        width: r * 2, height: r * 2,
        pointerEvents: 'none',
        willChange: 'transform',
        // Selected bubble renders ABOVE all neighbours
        zIndex: selected ? 20 : 1,
      }}
    >
      {/* SVG morphs between circle and the assigned Figma-esque shape.
          overflow:visible lets the expanded shape extend beyond the div bounds. */}
      <svg
        viewBox="0 0 100 100"
        style={{
          position: 'absolute',
          // Slightly larger than the div so overflow coordinates render correctly
          inset: 0, width: '100%', height: '100%',
          overflow: 'visible',
          filter: selected
            ? 'drop-shadow(0 14px 36px rgba(0,0,0,0.60))'
            : 'drop-shadow(0 3px 8px rgba(0,0,0,0.28))',
          transition: 'filter 0.35s ease',
        }}
      >
        <motion.path
          initial={{ d: CIRCLE_PATH }}
          animate={{ d: selected ? shapePath : CIRCLE_PATH }}
          transition={{
            d: { type: 'spring', stiffness: 110, damping: 13, mass: 1.1 },
          }}
          fill={fill}
        />
      </svg>

      {/* Text — sits above SVG, centred in original bubble bounds */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 2,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column',
        padding: `0 ${Math.round(r * 0.18)}px`,
        pointerEvents: 'none',
      }}>
        <span style={{
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: fs, fontWeight: 700,
          color: txtCol, textAlign: 'center',
          letterSpacing: '-0.02em', lineHeight: 1.2,
        }}>
          {event.title}
        </span>
      </div>
    </div>
  );
}

// ─── Unified BubbleSheet ──────────────────────────────────────────────────────
const MINI_H = 155;

function BubbleSheet({
  event, catColor, category, onDismiss,
}: {
  event: Event | null; catColor: string;
  category: Category | undefined; onDismiss: () => void;
}) {
  const { addToBasket, removeFromBasket, isInBasket } = useApp();
  const screenH = useRef(typeof window !== 'undefined' ? window.innerHeight : 812).current;
  const MINI_Y  = screenH - MINI_H;

  const sheetY   = useMotionValue(screenH);
  const animCtrl = useRef<{ stop: () => void } | null>(null);
  const [expanded, setExpanded] = useState(false);
  const expandedRef = useRef(false);
  const scrollRef   = useRef<HTMLDivElement>(null);

  const backdropOpacity = useTransform(sheetY, [0, MINI_Y], [0.70, 0]);

  const snapTo = useCallback((target: number) => {
    animCtrl.current?.stop();
    animCtrl.current = motionAnimate(sheetY, target, {
      type: 'spring', stiffness: 340, damping: 36,
    }) as unknown as { stop: () => void };
  }, [sheetY]);

  const snapToMini = useCallback(() => {
    expandedRef.current = false; setExpanded(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    snapTo(MINI_Y);
  }, [MINI_Y, snapTo]);

  const snapToFull = useCallback(() => {
    expandedRef.current = true; setExpanded(true);
    snapTo(0);
  }, [snapTo]);

  const dismiss = useCallback(() => {
    expandedRef.current = false; setExpanded(false);
    snapTo(screenH + 60);
    setTimeout(onDismiss, 380);
  }, [screenH, snapTo, onDismiss]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (event) {
      expandedRef.current = false; setExpanded(false);
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      snapTo(MINI_Y);
    } else {
      snapTo(screenH + 60);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event?.id, !event]);

  const ptrRef = useRef({ active:false, startY:0, startVal:0, velY:0, lastY:0 });
  const onDragDown = (e: React.PointerEvent) => {
    e.stopPropagation(); animCtrl.current?.stop();
    ptrRef.current = { active:true, startY:e.clientY, startVal:sheetY.get(), velY:0, lastY:e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: React.PointerEvent) => {
    const p = ptrRef.current; if (!p.active) return;
    p.velY = e.clientY-p.lastY; p.lastY = e.clientY;
    sheetY.set(Math.max(0, Math.min(MINI_Y+120, p.startVal+(e.clientY-p.startY))));
  };
  const onDragUp = () => {
    const p = ptrRef.current; if (!p.active) return; p.active = false;
    const y = sheetY.get(), vel = p.velY;
    if (vel < -4 || y < MINI_Y*0.62) snapToFull();
    else if (expandedRef.current) { if (vel > 5 || y > MINI_Y*0.72) snapToMini(); else snapToFull(); }
    else { if (vel > 9 || y > MINI_Y+70) dismiss(); else snapToMini(); }
  };

  const inBasket = event ? isInBasket(event.id) : false;
  const cat = event ? (category ?? getCategoryById(event.categoryId)) : null;
  const color = cat?.color ?? catColor;

  const handleBasket = (e: React.MouseEvent) => {
    e.stopPropagation(); if (!event) return;
    if (inBasket) removeFromBasket(event.id);
    else { addToBasket(event); try { navigator.vibrate?.([20,10,40]); } catch(_){} }
  };

  return (
    <>
      <motion.div
        style={{
          position:'absolute', inset:0, zIndex:38,
          background:'#000', opacity:backdropOpacity,
          pointerEvents: expanded ? 'auto' : 'none',
        }}
        onClick={() => expanded ? snapToMini() : dismiss()}
      />

      <motion.div style={{
        y: sheetY,
        position:'absolute', top:0, left:0, right:0,
        height:screenH, zIndex:40,
        background:'#141414',
        borderRadius:'20px 20px 0 0',
        display:'flex', flexDirection:'column',
        boxShadow:'0 -1px 0 rgba(255,255,255,0.06)',
      }}>

        {/* ── MINI ZONE ─── */}
        <div
          onPointerDown={onDragDown} onPointerMove={onDragMove}
          onPointerUp={onDragUp} onPointerCancel={onDragUp}
          style={{
            flexShrink:0, height:MINI_H,
            display:'flex', flexDirection:'column', justifyContent:'center',
            padding:'8px 18px 12px',
            cursor:'grab', touchAction:'none',
            borderBottom: expanded ? '1px solid rgba(255,255,255,0.07)' : 'none',
          }}
        >
          <div style={{
            width:32, height:4, borderRadius:99,
            background:'rgba(255,255,255,0.18)',
            margin:'0 auto 12px', flexShrink:0,
          }}/>

          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <div
              style={{ flex:1, minWidth:0, cursor:'pointer' }}
              onClick={(e) => { e.stopPropagation(); if (!expanded) snapToFull(); }}
            >
              {event && (
                <>
                  <p style={{
                    fontFamily:'Rethink Sans, sans-serif',
                    fontSize:17, fontWeight:800, letterSpacing:'-0.025em',
                    color:'white', marginBottom:3,
                    whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
                  }}>
                    {event.title}
                  </p>
                  <p style={{
                    fontFamily:'Rethink Sans, sans-serif',
                    fontSize:13, color:'rgba(255,255,255,0.48)', lineHeight:1.35,
                    overflow:'hidden', display:'-webkit-box',
                    WebkitLineClamp:1, WebkitBoxOrient:'vertical',
                  }}>
                    {expanded
                      ? `${event.date} · ${event.time} · ${event.price}`
                      : event.description}
                  </p>
                </>
              )}
            </div>

            {/* Add/Check button — shown in BOTH mini and expanded states */}
            <motion.button
              onClick={handleBasket}
              onPointerDown={(e) => e.stopPropagation()}
              whileTap={{scale:0.84}}
              style={{
                width:50, height:50, borderRadius:'50%', flexShrink:0,
                background: 'white',
                border: 'none',
                outline: 'none',
                WebkitAppearance: 'none' as const,
                display:'flex', alignItems:'center', justifyContent:'center',
                cursor:'pointer', WebkitTapHighlightColor:'transparent',
                boxShadow:'0 2px 12px rgba(0,0,0,0.3)',
              }}
            >
              <AnimatePresence mode="wait">
                {inBasket
                  ? <motion.span key="chk" initial={{scale:0,rotate:-20}} animate={{scale:1,rotate:0}} exit={{scale:0}} transition={{type:'spring',stiffness:400,damping:22}}>
                      <Check size={20} color="#62B788" strokeWidth={2.8}/>
                    </motion.span>
                  : <motion.span key="pls" initial={{scale:0}} animate={{scale:1}} exit={{scale:0}}>
                      <Plus size={22} color="#0a0a0a" strokeWidth={2.5}/>
                    </motion.span>
                }
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Who's going — mini strip */}
          {event && (
            <div style={{ display:'flex', alignItems:'center', marginTop:10, gap:0 }}>
              {AVATARS.slice(0,4).map((src,i)=>(
                <img key={i} src={src} alt="" style={{
                  width:22, height:22, borderRadius:'50%',
                  objectFit:'cover',
                  border:'1.5px solid #141414',
                  marginLeft: i > 0 ? -8 : 0,
                }}/>
              ))}
              <span style={{
                fontFamily:'Rethink Sans, sans-serif',
                fontSize:12, color:'rgba(255,255,255,0.40)',
                marginLeft:10,
              }}>
                {event.attendees.toLocaleString()} going
              </span>
            </div>
          )}
        </div>

        {/* ── FULL CONTENT ─── */}
        <div ref={scrollRef} style={{
          flex:1, overflowY:expanded?'auto':'hidden',
          opacity:expanded?1:0, transition:'opacity 0.18s ease',
        }}>
          {event && (
            <div style={{paddingBottom:100}}>
              <div style={{position:'relative',height:210}}>
                <img src={event.image} alt={event.title}
                  style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                <div style={{
                  position:'absolute',inset:0,
                  background:'linear-gradient(0deg,#141414 0%,rgba(20,20,20,0.18) 55%)',
                }}/>
                {cat && (
                  <div style={{
                    position:'absolute',top:14,left:20,
                    display:'flex',alignItems:'center',gap:6,
                    padding:'6px 12px',borderRadius:999,
                    background:'rgba(0,0,0,0.55)',backdropFilter:'blur(8px)',
                    border:`1px solid ${color}44`,
                  }}>
                    <span style={{fontSize:13}}>{cat.emoji}</span>
                    <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:12,color,fontWeight:700}}>{cat.label}</span>
                  </div>
                )}
              </div>

              <div style={{padding:'0 20px'}}>
                <div style={{paddingTop:16,paddingBottom:14}}>
                  <h2 style={{fontFamily:'Cormorant Garamond, serif',fontSize:28,fontWeight:700,letterSpacing:'-0.01em',color:'white',marginBottom:8}}>
                    {event.title}
                  </h2>
                  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                    <span style={{padding:'4px 10px',borderRadius:999,background:'rgba(255,255,255,0.07)',fontFamily:'Rethink Sans, sans-serif',fontSize:12,color:'rgba(255,255,255,0.55)'}}>
                      {event.date} · {event.time}
                    </span>
                    <span style={{padding:'4px 10px',borderRadius:999,background:`${color}22`,fontFamily:'Rethink Sans, sans-serif',fontSize:12,color,fontWeight:700}}>
                      {event.price}
                    </span>
                  </div>
                </div>

                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:18}}>
                  {[
                    {icon:<MapPin size={14} color={color} strokeWidth={2}/>,label:'Venue',val:event.venue,sub:event.neighborhood},
                    {icon:<Users size={14} color={color} strokeWidth={2}/>,label:'Attending',val:event.attendees.toLocaleString(),sub:'going'},
                  ].map(item=>(
                    <div key={item.label} style={{display:'flex',alignItems:'flex-start',gap:10,padding:12,borderRadius:14,background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)'}}>
                      <div style={{marginTop:1}}>{item.icon}</div>
                      <div>
                        <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:10,color:'#6b7280',marginBottom:2}}>{item.label}</p>
                        <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:13,color:'white',fontWeight:600}}>{item.val}</p>
                        <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:10,color:'#6b7280'}}>{item.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{padding:16,borderRadius:16,marginBottom:16,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.06)'}}>
                  <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:14,color:'rgba(255,255,255,0.70)',lineHeight:1.65}}>
                    {event.description}
                  </p>
                </div>

                <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:22}}>
                  {event.tags.map(tag=>(
                    <span key={tag} style={{padding:'4px 12px',borderRadius:999,background:`${color}14`,border:`1px solid ${color}30`,fontFamily:'Rethink Sans, sans-serif',fontSize:12,color,fontWeight:600}}>#{tag}</span>
                  ))}
                </div>

                <div style={{padding:16,borderRadius:16,marginBottom:20,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.06)'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                    <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:14,color:'white',fontWeight:700}}>Vibe Check</span>
                    <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:12,color:'#6b7280'}}>4.2 · 234 reactions</span>
                  </div>
                  <div style={{display:'flex',gap:4}}>
                    {[0,1,2,3,4].map(i=>(
                      <div key={i} style={{flex:1,height:6,borderRadius:3,background:i<4?color:'rgba(255,255,255,0.10)',opacity:i<4?1-i*0.08:1}}/>
                    ))}
                  </div>
                </div>

                <div style={{marginBottom:20}}>
                  <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:14,color:'white',fontWeight:700,marginBottom:12}}>Who's Going</p>
                  <div style={{display:'flex',alignItems:'center'}}>
                    {AVATARS.map((src,i)=>(
                      <img key={i} src={src} alt="" style={{width:34,height:34,borderRadius:'50%',objectFit:'cover',border:'2px solid #141414',marginLeft:i>0?-10:0}}/>
                    ))}
                    <div style={{width:34,height:34,borderRadius:'50%',background:'rgba(255,255,255,0.09)',border:'2px solid #141414',marginLeft:-10,display:'flex',alignItems:'center',justifyContent:'center'}}>
                      <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:9,color:'#9ca3af'}}>+{(event.attendees-AVATARS.length).toLocaleString()}</span>
                    </div>
                    <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:12,color:'#6b7280',marginLeft:10}}>going this weekend</p>
                  </div>
                </div>

                <div style={{marginBottom:20}}>
                  <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:14,color:'white',fontWeight:700,marginBottom:12}}>Reactions</p>
                  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                    {REACTIONS.map(r=>(
                      <motion.div key={r.emoji} whileTap={{scale:0.90}} style={{display:'flex',alignItems:'center',gap:6,padding:'8px 14px',borderRadius:999,cursor:'pointer',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.10)'}}>
                        <span style={{fontSize:16}}>{r.emoji}</span>
                        <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:12,color:'#9ca3af'}}>{r.count.toLocaleString()}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div style={{marginBottom:24}}>
                  <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:14,color:'white',fontWeight:700,marginBottom:14}}>From the Crowd</p>
                  <div style={{display:'flex',flexDirection:'column',gap:16}}>
                    {COMMENTS.map((c,i)=>(
                      <div key={i} style={{display:'flex',gap:12}}>
                        <img src={c.avatar} alt="" style={{width:34,height:34,borderRadius:'50%',objectFit:'cover',flexShrink:0,border:`1.5px solid ${color}33`}}/>
                        <div style={{flex:1}}>
                          <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                            <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:13,color:'white',fontWeight:700}}>{c.name}</span>
                            <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:11,color:'#4b5563'}}>{c.time}</span>
                          </div>
                          <p style={{fontFamily:'Rethink Sans, sans-serif',fontSize:13,color:'#9ca3af',lineHeight:1.55}}>{c.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{display:'flex',gap:10}}>
                  <motion.button onClick={handleBasket} whileTap={{scale:0.97}} style={{
                    flex:1,padding:'14px 0',borderRadius:14,cursor:'pointer',
                    display:'flex',alignItems:'center',justifyContent:'center',gap:8,
                    background:inBasket?'rgba(0,255,136,0.14)':cat?`linear-gradient(135deg,${cat.gradient[0]},${cat.gradient[1]})`:color,
                    border:inBasket?'1px solid rgba(0,255,136,0.38)':'none',
                  }}>
                    {inBasket&&<CheckCircle size={16} color="#00ff88" strokeWidth={2.5}/>}
                    <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:15,fontWeight:800,letterSpacing:'-0.01em',color:inBasket?'#00ff88':textOn(cat?.gradient[0]??color)}}>
                      {inBasket?'In Your Plan':'Add to Plan'}
                    </span>
                  </motion.button>
                  <motion.button whileTap={{scale:0.92}} style={{padding:14,borderRadius:14,cursor:'pointer',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.10)'}}>
                    <Navigation size={18} color="white" strokeWidth={2}/>
                  </motion.button>
                  <motion.button whileTap={{scale:0.92}} style={{padding:14,borderRadius:14,cursor:'pointer',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.10)'}}>
                    <Share2 size={18} color="white" strokeWidth={2}/>
                  </motion.button>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}

// ─── Category page ────────────────────────────────────────────────────────────
export function Category() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { basket, addToBasket, isInBasket } = useApp();

  const category  = getCategoryById(id ?? '');
  const allEvents = useMemo(() => getEventsByCategory(id ?? '').slice(0, MAX_BUBBLES), [id]);
  const basketCount = basket.length;

  const [selectedIdx, setSelectedIdx] = useState(-1);
  const selectedEvent = selectedIdx >= 0 ? allEvents[selectedIdx] : null;

  // Ref so the RAF loop always reads the current selection without re-subscribing
  const selectedIdxRef = useRef(-1);
  useEffect(() => { selectedIdxRef.current = selectedIdx; }, [selectedIdx]);

  // ── Per-bubble colours and shape assignments ──────────────────────────────
  const { bubbleColors, shapeIndices } = useMemo(() => {
    if (!category) return { bubbleColors: [] as string[], shapeIndices: [] as number[] };
    const seed = strHash(id ?? 'x');
    const pal  = makePalette(category);
    return {
      bubbleColors: allEvents.map((_, i) =>
        pal[Math.floor(seeded(seed + i * 11) * pal.length)],
      ),
      shapeIndices: allEvents.map((_, i) =>
        Math.floor(seeded(seed + i * 17) * MORPH_SHAPES.length),
      ),
    };
  }, [allEvents, category, id]);

  // ── Force-packed slots ────────────────────────────────────────────────────
  const slots = useMemo(() => {
    const radii = allEvents.map(e => getR(e.attendees));
    return packBubbles(allEvents.length, radii, strHash(id ?? 'x'));
  }, [allEvents, id]);

  // ── DOM refs ──────────────────────────────────────────────────────────────
  const bubbleDivRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canvasRef     = useRef<HTMLDivElement>(null);
  const containerRef  = useRef<HTMLDivElement>(null);
  const rafRef        = useRef(0);
  const scatterRef    = useRef<ScatterItem[]>([]);
  const panRef        = useRef({ x:0, y:0, vx:0, vy:0 });
  const dragRef       = useRef({
    active:false, moved:false,
    startX:0, startY:0, lastX:0, lastY:0, flingX:0, flingY:0,
  });

  const onRegister = useCallback((i: number, el: HTMLDivElement | null) => {
    bubbleDivRefs.current[i] = el;
  }, []);

  const getInitPan = useCallback(() => {
    const w = containerRef.current?.offsetWidth  ?? 430;
    const h = containerRef.current?.offsetHeight ?? 760;
    return { x: w/2 - CX, y: h/2 - CY };
  }, []);

  const buildScatter = (count: number): ScatterItem[] =>
    Array.from({ length:count }, (_,i) => ({
      dx:0, dy:-(680+i*40), vx:0, vy:0, intro:true, delay:Math.floor(i/2)*4,
    }));

  useLayoutEffect(() => {
    const p = getInitPan();
    panRef.current = { x:p.x, y:p.y, vx:0, vy:0 };
    if (canvasRef.current) canvasRef.current.style.transform = `translate(${p.x}px,${p.y}px)`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ── RAF physics loop ──────────────────────────────────────────────────────
  useEffect(() => {
    const p = getInitPan();
    panRef.current     = { x:p.x, y:p.y, vx:0, vy:0 };
    scatterRef.current = buildScatter(allEvents.length);
    setSelectedIdx(-1);
    const GRAVITY = 1.55, BOUNCE = 0.24, n = allEvents.length;
    // Pre-compute base radii (stable for this category)
    const baseR = allEvents.map(e => getR(e.attendees));

    const tick = () => {
      const pan = panRef.current, sc = scatterRef.current;

      if (!dragRef.current.active) {
        pan.x += pan.vx; pan.y += pan.vy;
        pan.vx *= 0.96;  pan.vy *= 0.96;
        const cW = containerRef.current?.offsetWidth  ?? 430;
        const cH = containerRef.current?.offsetHeight ?? 760;
        const S=0.046, pad=200;
        const minX=-(CANVAS_W-cW)-pad, maxX=pad, minY=-(CANVAS_H-cH)-pad, maxY=pad;
        if(pan.x<minX)pan.vx+=(minX-pan.x)*S; if(pan.x>maxX)pan.vx+=(maxX-pan.x)*S;
        if(pan.y<minY)pan.vy+=(minY-pan.y)*S; if(pan.y>maxY)pan.vy+=(maxY-pan.y)*S;
      }

      // Spring-damper restoring force (toward slot position)
      for (const s of sc) {
        if (s.intro) {
          if (s.delay>0){s.delay--;continue;}
          s.vy+=GRAVITY; s.dy+=s.vy;
          if (s.dy>=0&&s.vy>0){s.dy=0;s.vy=-s.vy*BOUNCE;if(Math.abs(s.vy)<2){s.vy=0;s.intro=false;}}
        } else {
          s.vx += -s.dx * 0.09; s.vy += -s.dy * 0.09;
          s.vx *= 0.80;         s.vy *= 0.80;
          s.dx += s.vx;         s.dy += s.vy;
        }
      }

      // ── Full N-body collision resolution ────────────────────────────────
      // Every pair is checked every frame.
      // The selected bubble uses an expanded effective radius (1.65×) so its
      // larger SVG shape pushes neighbours away. Those neighbours cascade into
      // their own neighbours, giving a true ripple through the whole cluster.
      const si = selectedIdxRef.current;
      const effR = baseR.map((r, i) => i === si ? r * 1.65 : r);

      for (let i = 0; i < n; i++) {
        const sci = sc[i]; if (!sci || sci.intro || !slots[i]) continue;
        for (let j = i + 1; j < n; j++) {
          const scj = sc[j]; if (!scj || scj.intro || !slots[j]) continue;

          const ddx  = (slots[j].x + scj.dx) - (slots[i].x + sci.dx);
          const ddy  = (slots[j].y + scj.dy) - (slots[i].y + sci.dy);
          const dist = Math.hypot(ddx, ddy) || 0.001;
          const minD = effR[i] + effR[j];

          if (dist < minD) {
            const ov  = minD - dist;
            const str = ov * 0.32;
            const fx  = (ddx / dist) * str;
            const fy  = (ddy / dist) * str;
            // Symmetric — both bubbles get pushed apart
            scj.vx += fx; scj.vy += fy;
            sci.vx -= fx; sci.vy -= fy;
          }
        }
      }

      if (canvasRef.current) {
        canvasRef.current.style.transform = `translate(${pan.x}px,${pan.y}px)`;
      }
      sc.forEach((s,i) => {
        const el = bubbleDivRefs.current[i]; if(!el) return;
        el.style.transform = (Math.abs(s.dx)>0.08||Math.abs(s.dy)>0.08)
          ? `translate(${s.dx}px,${s.dy}px)` : '';
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ── Hit test ─────────────────────────────────────────────────────────────
  const hitTest = useCallback((cx: number, cy: number): number => {
    const rect = containerRef.current?.getBoundingClientRect(); if (!rect) return -1;
    const pan  = panRef.current;
    const tx   = cx-rect.left-pan.x, ty = cy-rect.top-pan.y;
    for (let i = 0; i < allEvents.length; i++) {
      const slot=slots[i]; if(!slot)continue;
      const sc=scatterRef.current[i]; if(!sc)continue;
      if (Math.hypot(tx-slot.x-sc.dx, ty-slot.y-sc.dy) <= getR(allEvents[i].attendees)) return i;
    }
    return -1;
  }, [allEvents, slots]);

  // ── Canvas pointer handlers ───────────────────────────────────────────────
  const onPointerDown = (e: React.PointerEvent) => {
    panRef.current.vx=0; panRef.current.vy=0;
    dragRef.current={active:true,moved:false,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,flingX:0,flingY:0};
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const hit = hitTest(e.clientX, e.clientY);
    if (hit >= 0) setSelectedIdx(hit);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current; if (!d.active) return;
    const dx=e.clientX-d.lastX, dy=e.clientY-d.lastY;
    d.lastX=e.clientX; d.lastY=e.clientY;
    if (Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>6) d.moved=true;
    if (d.moved){panRef.current.x+=dx;panRef.current.y+=dy;d.flingX=d.flingX*0.6+dx*0.4;d.flingY=d.flingY*0.6+dy*0.4;}
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current; d.active=false;
    if (d.moved){panRef.current.vx=d.flingX*1.1;panRef.current.vy=d.flingY*1.1;return;}
    const hit = hitTest(e.clientX, e.clientY);
    if (hit >= 0) {
      // Gentle scatter impulse so neighbours softly drift out of the way
      const selSlot = slots[hit], selR = getR(allEvents[hit].attendees) * 1.65;
      if (selSlot) {
        for (let j = 0; j < allEvents.length; j++) {
          if (j === hit) continue;
          const os = slots[j]; if (!os) continue;
          const sc = scatterRef.current[j]; if (!sc||sc.intro) continue;
          const ddx=os.x-selSlot.x, ddy=os.y-selSlot.y;
          const od=Math.hypot(ddx,ddy)||1;
          const ov=Math.max(0, selR+getR(allEvents[j].attendees)-od);
          const str=Math.max(0,1-od/340)*1.6 + ov*0.045;
          sc.vx+=(ddx/od)*str; sc.vy+=(ddy/od)*str;
        }
      }
      try{navigator.vibrate?.(14);}catch(_){}
      setSelectedIdx(hit);
    } else {
      setSelectedIdx(-1);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  if (!category) {
    return (
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',height:'100dvh',background:'#0a0a0a'}}>
        <p style={{fontFamily:'Rethink Sans, sans-serif',color:'#555'}}>Category not found</p>
      </div>
    );
  }

  const color = category.color;

  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',minHeight:'100dvh',background:'#000'}}>
      <div style={{position:'relative',overflow:'hidden',width:'100%',maxWidth:430,height:'100dvh',background:'#0a0a0a'}}>

        {/* Header fade */}
        <div style={{position:'absolute',top:0,left:0,right:0,height:140,zIndex:20,background:'linear-gradient(to bottom,rgba(10,10,10,0.96) 0%,transparent 100%)',pointerEvents:'none'}}/>

        {/* Header */}
        <div style={{position:'absolute',top:0,left:0,right:0,zIndex:30,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'max(env(safe-area-inset-top,0px),50px) 16px 16px'}}>
          <motion.button onClick={()=>navigate(-1)} whileTap={{scale:0.88}} style={{width:36,height:36,borderRadius:'50%',cursor:'pointer',outline:'none',background:'rgba(255,255,255,0.08)',border:'1px solid rgba(255,255,255,0.14)',display:'flex',alignItems:'center',justifyContent:'center',WebkitTapHighlightColor:'transparent'}}>
            <ChevronLeft size={17} color="rgba(255,255,255,0.85)" strokeWidth={2}/>
          </motion.button>

          <h1 style={{fontFamily:'Cormorant Garamond, serif',fontSize:22,fontWeight:700,letterSpacing:'0.01em',color:'white'}}>
            {category.label}
          </h1>

          <motion.button onClick={()=>navigate('/map')} whileTap={{scale:0.94}} style={{background:'rgba(255,255,255,0.08)',border:'1px solid rgba(255,255,255,0.14)',borderRadius:999,padding:'8px 12px',gap:7,display:'flex',alignItems:'center',cursor:'pointer',outline:'none',WebkitTapHighlightColor:'transparent'}}>
            <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:13,color:'rgba(255,255,255,0.85)'}}>tap in</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={basketCount}
                initial={{scale:0.5,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.5,opacity:0}}
                transition={{type:'spring',stiffness:520,damping:24}}
                style={{minWidth:20,height:20,borderRadius:999,flexShrink:0,background:basketCount>0?'rgba(255,255,255,0.95)':'transparent',border:`1.3px solid ${basketCount>0?'rgba(255,255,255,0.80)':'rgba(255,255,255,0.35)'}`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Rethink Sans, sans-serif',fontSize:10,fontWeight:700,color:basketCount>0?'#0a0a0a':'rgba(255,255,255,0.60)',padding:'0 4px'}}
              >
                {basketCount}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Bubble canvas */}
        <div
          ref={containerRef}
          style={{position:'absolute',inset:0,zIndex:10,touchAction:'none',cursor:'grab'}}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div ref={canvasRef} style={{position:'absolute',top:0,left:0,width:CANVAS_W,height:CANVAS_H,willChange:'transform'}}>
            {allEvents.map((event, i) => {
              const slot = slots[i]; if (!slot) return null;
              return (
                <SolidBubble
                  key={event.id}
                  index={i} event={event} r={getR(event.attendees)}
                  slot={slot}
                  fill={bubbleColors[i] ?? color}
                  shapeIdx={shapeIndices[i] ?? 0}
                  selected={selectedIdx === i}
                  onRegister={onRegister}
                />
              );
            })}
          </div>

          {/* Bottom fade */}
          <div style={{position:'absolute',bottom:0,left:0,right:0,height:120,pointerEvents:'none',zIndex:5,background:'linear-gradient(to top,rgba(10,10,10,0.88) 0%,transparent 100%)'}}/>

          {/* Explore hint */}
          <motion.div
            style={{position:'absolute',bottom:30,left:0,right:0,display:'flex',justifyContent:'center',pointerEvents:'none',zIndex:8}}
            initial={{opacity:0,y:6}}
            animate={{opacity:[0,0.60,0.60,0],y:[6,0,0,-4]}}
            transition={{duration:4.5,times:[0,0.14,0.72,1],delay:2.8}}
          >
            <div style={{padding:'8px 16px',borderRadius:999,background:'rgba(255,255,255,0.08)',border:'1px solid rgba(255,255,255,0.10)'}}>
              <span style={{fontFamily:'Rethink Sans, sans-serif',fontSize:12,color:'rgba(255,255,255,0.50)'}}>drag to explore · tap a bubble</span>
            </div>
          </motion.div>
        </div>

        {/* Unified sheet */}
        <BubbleSheet
          event={selectedEvent}
          catColor={color}
          category={category}
          onDismiss={() => setSelectedIdx(-1)}
        />
      </div>
    </div>
  );
}