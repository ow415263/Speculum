/**
 * MapView — full-screen Tap In mode
 *
 * Top bar  : "Add Friends" pill (left)  ·  Search circle (right)
 * Map body : heatmap blobs + circular hotspot markers (white rings, no emoji)
 * Bottom   : avatar · connect-dots · basket(badge) · "Tap Out" red pill
 *
 * Matching the design reference: light/grey map aesthetic with dark
 * heatmap overlays and minimal white circle markers.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, UserPlus, MapPin, Navigation, X } from 'lucide-react';
import { useNavigate } from 'react-router';
import { categories, events, gbcPrograms, gbcProjects, SHOW_MODE } from '../data/mock';
import { useApp } from '../context/AppContext';
import svgPaths from '../../imports/svg-t0yfj4jyxa';
import { QrCode } from 'lucide-react';

const AVATAR_SRC = 'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200';

// ─── Inline icons ─────────────────────────────────────────────────────────────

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

function TapOutIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="5.8" stroke="white" strokeWidth="1.3" strokeOpacity="0.75" />
      <circle cx="7" cy="7" r="2.6" fill="white" />
    </svg>
  );
}

function BasketIcon({ color = '#E4E4E4' }: { color?: string }) {
  return (
    <svg width="20" height="19" viewBox="0 0 25 24" fill="none">
      <path d={svgPaths.p1899740} fill={color} />
    </svg>
  );
}

// ─── Map data ─────────────────────────────────────────────────────────────────
const EVENT_MAP_PINS = [
  { event: events.find(e => e.id === 'c1')!,  x: 42, y: 45, cat: categories[0] },
  { event: events.find(e => e.id === 'm1')!,  x: 68, y: 60, cat: categories[1] },
  { event: events.find(e => e.id === 'a3')!,  x: 25, y: 72, cat: categories[3] },
  { event: events.find(e => e.id === 's1')!,  x: 78, y: 28, cat: categories[2] },
  { event: events.find(e => e.id === 'f1')!,  x: 55, y: 55, cat: categories[4] },
  { event: events.find(e => e.id === 'n1')!,  x: 33, y: 35, cat: categories[5] },
  { event: events.find(e => e.id === 'fa1')!, x: 60, y: 40, cat: categories[8] },
  { event: events.find(e => e.id === 't1')!,  x: 18, y: 52, cat: categories[7] },
];

// Heatmap cluster positions — larger blobs to match screenshot aesthetic
const HOTSPOTS = [
  { x: 18, y: 30, r: 70,  intensity: 0.48 },
  { x: 42, y: 45, r: 88,  intensity: 0.55 },
  { x: 68, y: 58, r: 65,  intensity: 0.42 },
  { x: 33, y: 72, r: 55,  intensity: 0.38 },
  { x: 78, y: 28, r: 48,  intensity: 0.32 },
  { x: 55, y: 52, r: 52,  intensity: 0.36 },
  { x: 14, y: 65, r: 90,  intensity: 0.50 },
];

// ─── Map background (light/muted style matching screenshot) ───────────────────
function MapBackground() {
  return (
    <div className="absolute inset-0" style={{ background: '#c8c4bc' }}>
      {/* Street grid — light warm tone */}
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <defs>
          <pattern id="mv-grid1" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M36 0L0 0 0 36" fill="none" stroke="#b8b4ac" strokeWidth="0.4" />
          </pattern>
          <pattern id="mv-grid2" width="108" height="108" patternUnits="userSpaceOnUse">
            <path d="M108 0L0 0 0 108" fill="none" stroke="#aaa69e" strokeWidth="1.2" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="#ccc8c0" />
        <rect width="100%" height="100%" fill="url(#mv-grid1)" />
        <rect width="100%" height="100%" fill="url(#mv-grid2)" />
        {/* Major roads */}
        <line x1="0" y1="33%" x2="100%" y2="33%" stroke="#d0ccc4" strokeWidth="5" />
        <line x1="0" y1="60%" x2="100%" y2="60%" stroke="#d0ccc4" strokeWidth="4" />
        <line x1="28%" y1="0" x2="28%" y2="100%" stroke="#d0ccc4" strokeWidth="5" />
        <line x1="63%" y1="0" x2="63%" y2="100%" stroke="#d0ccc4" strokeWidth="4" />
        <line x1="48%" y1="0" x2="52%" y2="100%" stroke="#cac6be" strokeWidth="2" />
        {/* Blocks */}
        {[...Array(14)].map((_, i) => (
          <rect key={i}
            x={`${12 + (i % 5) * 16}%`} y={`${18 + Math.floor(i / 5) * 24}%`}
            width={`${5 + (i % 3)}%`} height={`${5 + (i % 2) * 2}%`}
            fill="#b8b4ac" rx="2" opacity="0.6" />
        ))}
      </svg>

      {/* Dark heatmap blobs — semi-transparent dark overlays */}
      {HOTSPOTS.map((h, i) => (
        <div key={i} className="absolute pointer-events-none" style={{
          left: `${h.x}%`, top: `${h.y}%`,
          width: h.r * 2, height: h.r * 2,
          transform: 'translate(-50%,-50%)',
          background: `radial-gradient(circle, rgba(30,28,24,${h.intensity}) 0%, rgba(30,28,24,${h.intensity * 0.5}) 45%, transparent 75%)`,
          filter: 'blur(16px)',
        }} />
      ))}

      {/* White circle markers (simple ring style, matching screenshot) */}
      {EVENT_MAP_PINS.filter(p => p.event).map((pin, i) => (
        <motion.div key={pin.event?.id ?? i} className="absolute"
          style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%,-50%)' }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: i * 0.06, type: 'spring', stiffness: 400, damping: 24 }}>
          {/* Simple white ring marker */}
          <div style={{
            width: 12, height: 12, borderRadius: '50%',
            background: 'white',
            border: '2px solid rgba(0,0,0,0.25)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
          }} />
        </motion.div>
      ))}

      {/* Extra scattered markers (matching screenshot density) */}
      {[
        { x: 22, y: 18 }, { x: 48, y: 22 }, { x: 72, y: 14 }, { x: 85, y: 45 },
        { x: 10, y: 50 }, { x: 38, y: 62 }, { x: 70, y: 75 }, { x: 52, y: 80 },
        { x: 80, y: 68 }, { x: 30, y: 44 }, { x: 60, y: 32 }, { x: 16, y: 78 },
        { x: 44, y: 36 }, { x: 75, y: 50 }, { x: 20, y: 58 }, { x: 56, y: 66 },
        { x: 88, y: 22 }, { x: 8, y: 38 },
      ].map((pt, i) => (
        <motion.div key={`pt-${i}`} className="absolute pointer-events-none"
          style={{ left: `${pt.x}%`, top: `${pt.y}%`, transform: 'translate(-50%,-50%)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 + i * 0.03 }}>
          <div style={{
            width: 9, height: 9, borderRadius: '50%',
            background: 'white',
            border: '1.5px solid rgba(0,0,0,0.2)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.22)',
          }} />
        </motion.div>
      ))}

      {/* User location */}
      <div className="absolute" style={{ left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }}>
        <motion.div className="absolute rounded-full"
          style={{ width: 40, height: 40, background: 'rgba(59,130,246,0.25)', left: -20, top: -20 }}
          animate={{ scale: [1, 2], opacity: [0.5, 0] }}
          transition={{ duration: 2, repeat: Infinity }} />
        <div className="relative w-5 h-5 rounded-full bg-blue-500 border-2 border-white shadow-lg shadow-blue-500/60 -translate-x-1/2 -translate-y-1/2"
          style={{ boxShadow: '0 0 0 4px rgba(59,130,246,0.25)' }} />
      </div>
    </div>
  );
}

// ─── GBC Show Floor Booth Grid ───────────────────────────────────────────────
function BoothGrid() {
  const navigate = useNavigate();
  const { isProgram, isVisited } = useApp();

  // Group projects by program for the grid layout
  const programRows = gbcPrograms.map((prog) => ({
    program: prog,
    projects: gbcProjects.filter((p) => p.programId === prog.id),
  }));

  return (
    <div
      style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '12px 16px',
        scrollbarWidth: 'none',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      {/* Venue header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        marginBottom: 16, paddingTop: 4,
      }}>
        <div style={{
          flex: 1, height: 1,
          background: 'rgba(255,255,255,0.06)',
        }} />
        <span style={{
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 10, color: 'rgba(255,255,255,0.25)',
          letterSpacing: '0.12em', textTransform: 'uppercase',
        }}>
          Show Floor
        </span>
        <div style={{
          flex: 1, height: 1,
          background: 'rgba(255,255,255,0.06)',
        }} />
      </div>

      {/* Entrance indicator */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: 8, marginBottom: 16,
        padding: '8px 16px', borderRadius: 8,
        background: 'rgba(255,255,255,0.04)',
        border: '1px dashed rgba(255,255,255,0.1)',
      }}>
        <motion.div
          animate={{ scale: [1, 1.4, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            width: 8, height: 8, borderRadius: '50%',
            background: '#3b82f6',
            boxShadow: '0 0 8px rgba(59,130,246,0.7)',
          }}
        />
        <span style={{
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 11, color: 'rgba(255,255,255,0.35)',
        }}>
          You are here · Main Entrance
        </span>
      </div>

      {/* Program rows */}
      {programRows.map(({ program, projects }, rowIdx) => {
        const isSelected = isProgram(program.id);
        return (
          <motion.div
            key={program.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: rowIdx * 0.06, type: 'spring', stiffness: 300, damping: 30 }}
            style={{ marginBottom: 12 }}
          >
            {/* Program header row */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              marginBottom: 6, paddingLeft: 2,
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: isSelected ? program.color : 'rgba(255,255,255,0.2)',
                transition: 'background 0.2s ease',
                boxShadow: isSelected ? `0 0 6px ${program.color}` : 'none',
              }} />
              <span style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 11, fontWeight: 700,
                color: isSelected ? program.color : 'rgba(255,255,255,0.35)',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                transition: 'color 0.2s ease',
              }}>
                {program.label}
              </span>
            </div>

            {/* Booth cells row */}
            <div style={{
              display: 'flex', gap: 8,
              overflowX: 'auto', scrollbarWidth: 'none',
            }}>
              {projects.map((project) => {
                const visited = isVisited(project.id);
                return (
                  <motion.button
                    key={project.id}
                    onClick={() => navigate(`/project/${project.id}`)}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      flexShrink: 0,
                      width: 130, minHeight: 80,
                      padding: '12px 12px 10px',
                      borderRadius: 12,
                      background: isSelected
                        ? `${program.color}10`
                        : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${
                        visited
                          ? 'rgba(0,255,136,0.35)'
                          : isSelected
                            ? `${program.color}40`
                            : 'rgba(255,255,255,0.07)'
                      }`,
                      cursor: 'pointer',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'flex-start', gap: 6,
                      textAlign: 'left',
                      transition: 'all 0.18s ease',
                      position: 'relative',
                    }}
                  >
                    {/* Visited indicator */}
                    {visited && (
                      <div style={{
                        position: 'absolute', top: 8, right: 8,
                        width: 7, height: 7, borderRadius: '50%',
                        background: '#00ff88',
                        boxShadow: '0 0 6px rgba(0,255,136,0.6)',
                      }} />
                    )}

                    {/* Booth number */}
                    <span style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 9, fontWeight: 700,
                      color: isSelected ? program.color : 'rgba(255,255,255,0.25)',
                      letterSpacing: '0.08em', textTransform: 'uppercase',
                      transition: 'color 0.2s ease',
                    }}>
                      {project.boothNumber}
                    </span>

                    {/* Project title */}
                    <p style={{
                      fontFamily: 'Cormorant Garamond, serif',
                      fontSize: 15, fontWeight: 700,
                      color: isSelected ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.45)',
                      lineHeight: 1.2,
                      transition: 'color 0.2s ease',
                    }}>
                      {project.projectTitle}
                    </p>

                    {/* Team count */}
                    <span style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 10,
                      color: 'rgba(255,255,255,0.25)',
                    }}>
                      {project.teamMembers.length} member{project.teamMembers.length !== 1 ? 's' : ''}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        );
      })}

      {/* Bottom spacer */}
      <div style={{ height: 20 }} />
    </div>
  );
}

// ─── MapView ──────────────────────────────────────────────────────────────────
export function MapView() {
  const navigate = useNavigate();
  const { basket, setBasketOpen, setNfcModalOpen } = useApp();
  const [selectedPin, setSelectedPin] = useState<typeof EVENT_MAP_PINS[0] | null>(null);

  // ── SHOW MODE: Render illustrated booth grid ──────────────────────────────
  if (SHOW_MODE) {
    return (
      <div className="fixed inset-0 flex flex-col z-30" style={{ background: '#0a0a0a' }}>
        {/* Header */}
        <div
          className="flex-shrink-0 flex items-center justify-between px-4 pb-3"
          style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 54px)', background: '#0a0a0a' }}
        >
          <div>
            <h1 style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: 20, fontWeight: 700,
              color: 'rgba(255,255,255,0.92)',
            }}>
              GBC YES Show
            </h1>
            <p style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 11, color: 'rgba(255,255,255,0.3)',
              marginTop: 1,
            }}>
              Your selected programs are highlighted
            </p>
          </div>

          {/* QR Scan button */}
          <motion.button
            onClick={() => navigate('/scan')}
            whileTap={{ scale: 0.9 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '9px 16px', borderRadius: 999,
              background: 'linear-gradient(135deg, #ff5b5b, #ff3333)',
              border: 'none', cursor: 'pointer',
              boxShadow: '0 3px 14px rgba(255,60,60,0.4)',
            }}
          >
            <QrCode size={14} color="white" strokeWidth={2} />
            <span style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 13, fontWeight: 700, color: 'white',
            }}>
              Scan QR
            </span>
          </motion.button>
        </div>

        {/* Booth grid */}
        <BoothGrid />

        {/* Bottom bar */}
        <div className="flex-shrink-0 flex items-center justify-between px-4 pb-6 pt-3"
          style={{ background: '#0a0a0a', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-2">
            <motion.button onClick={() => navigate('/profile')}
              className="rounded-full overflow-hidden cursor-pointer flex-shrink-0"
              style={{ width: 44, height: 44, border: '2px solid rgba(255,255,255,0.15)' }}
              whileTap={{ scale: 0.9 }}>
              <img src={AVATAR_SRC} alt="Profile" className="w-full h-full object-cover" />
            </motion.button>
            <motion.button onClick={() => setNfcModalOpen(true)}
              className="flex items-center justify-center rounded-full cursor-pointer"
              style={{
                width: 44, height: 44,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
              whileTap={{ scale: 0.9 }}>
              <ConnectIcon />
            </motion.button>
          </div>

          <motion.button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 cursor-pointer"
            style={{
              background: '#c94040',
              border: '1px solid rgba(255,100,100,0.35)',
              boxShadow: '0 4px 18px rgba(201,64,64,0.4)',
              borderRadius: 999,
              paddingLeft: 18, paddingRight: 18,
              paddingTop: 12, paddingBottom: 12,
            }}
            whileTap={{ scale: 0.94 }}
          >
            <TapOutIcon />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, color: 'white', fontWeight: 600 }}>
              Tap Out
            </span>
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex flex-col z-30" style={{ background: '#c8c4bc' }}>
      {/* Map fills the whole screen */}
      <MapBackground />

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex items-center justify-between px-4"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 54px)', paddingBottom: 12 }}>

        {/* Add Friends pill */}
        <motion.button
          className="flex items-center gap-2 cursor-pointer"
          style={{
            background: 'rgba(30,28,24,0.82)',
            border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(12px)',
            borderRadius: 999,
            paddingLeft: 14, paddingRight: 16,
            paddingTop: 9, paddingBottom: 9,
          }}
          whileTap={{ scale: 0.94 }}
        >
          <UserPlus size={14} color="rgba(255,255,255,0.85)" strokeWidth={2} />
          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'rgba(255,255,255,0.88)' }}>
            Add Friends
          </span>
        </motion.button>

        {/* Search button */}
        <motion.button
          className="flex items-center justify-center rounded-full cursor-pointer"
          style={{
            width: 42, height: 42,
            background: 'rgba(30,28,24,0.82)',
            border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(12px)',
          }}
          whileTap={{ scale: 0.9 }}
        >
          <Search size={16} color="rgba(255,255,255,0.85)" strokeWidth={2} />
        </motion.button>
      </div>

      {/* ── Tappable pin area (middle of screen) ────────────────────────── */}
      <div className="flex-1 relative">
        {EVENT_MAP_PINS.filter(p => p.event).map((pin) => (
          <div key={pin.event.id} className="absolute cursor-pointer"
            style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%,-50%)', zIndex: 5 }}
            onClick={() => setSelectedPin(selectedPin?.event.id === pin.event.id ? null : pin)}>
            {/* Invisible hit area */}
            <div style={{ width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'white', border: '2px solid rgba(0,0,0,0.2)' }} />
            </div>
          </div>
        ))}
      </div>

      {/* ── Selected pin card ────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedPin && selectedPin.event && (
          <motion.div className="absolute z-20 px-4"
            style={{ bottom: 120 }}
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}>
            <div className="rounded-3xl overflow-hidden"
              style={{ background: 'rgba(20,18,16,0.96)', border: `1px solid ${selectedPin.cat.color}44`, backdropFilter: 'blur(20px)' }}>
              <div className="flex items-start gap-3 p-4">
                <div className="rounded-2xl overflow-hidden flex-shrink-0" style={{ width: 72, height: 72 }}>
                  <img src={selectedPin.event.image} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, fontWeight: 700, color: 'white' }}>
                      {selectedPin.event.title}
                    </h3>
                    <button onClick={() => setSelectedPin(null)} className="cursor-pointer">
                      <X size={14} color="#6b7280" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    <MapPin size={11} color={selectedPin.cat.color} strokeWidth={2} />
                    <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#9ca3af' }}>
                      {selectedPin.event.venue} · {selectedPin.event.time}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full"
                      style={{ background: `${selectedPin.cat.color}18`, border: `1px solid ${selectedPin.cat.color}44`, fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: selectedPin.cat.color, fontWeight: 600 }}>
                      {selectedPin.event.price}
                    </span>
                    <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280' }}>
                      {selectedPin.event.attendees.toLocaleString()} going
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 px-4 pb-4">
                <motion.button
                  onClick={() => navigate(`/category/${selectedPin.event.categoryId}`)}
                  className="flex-1 py-3 rounded-xl flex items-center justify-center cursor-pointer"
                  style={{ background: `linear-gradient(135deg, ${selectedPin.cat.gradient[0]}, ${selectedPin.cat.gradient[1]})` }}
                  whileTap={{ scale: 0.97 }}>
                  <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, fontWeight: 700, color: '#000' }}>
                    Explore {selectedPin.cat.label}
                  </span>
                </motion.button>
                <motion.button className="p-3 rounded-xl cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                  whileTap={{ scale: 0.95 }}>
                  <Navigation size={16} color="white" strokeWidth={2} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bottom icon row + Tap Out ────────────────────────────────────── */}
      <div className="relative z-10 flex items-center justify-between px-4 pb-6 pt-3">

        {/* Left: avatar · connect · basket */}
        <div className="flex items-center gap-2">
          {/* Avatar */}
          <motion.button onClick={() => navigate('/profile')}
            className="rounded-full overflow-hidden cursor-pointer flex-shrink-0"
            style={{ width: 44, height: 44, border: '2px solid rgba(255,255,255,0.2)', boxShadow: '0 2px 12px rgba(0,0,0,0.4)' }}
            whileTap={{ scale: 0.9 }}>
            <img src={AVATAR_SRC} alt="Profile" className="w-full h-full object-cover" />
          </motion.button>

          {/* Connect dots */}
          <motion.button onClick={() => setNfcModalOpen(true)}
            className="flex items-center justify-center rounded-full cursor-pointer"
            style={{
              width: 44, height: 44,
              background: 'rgba(30,28,24,0.88)',
              border: '1px solid rgba(255,255,255,0.14)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            }}
            whileTap={{ scale: 0.9 }}>
            <ConnectIcon />
          </motion.button>

          {/* Basket */}
          <motion.button onClick={() => setBasketOpen(true)}
            className="relative flex items-center justify-center rounded-full cursor-pointer"
            style={{
              width: 44, height: 44,
              background: 'rgba(30,28,24,0.88)',
              border: '1px solid rgba(255,255,255,0.14)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            }}
            whileTap={{ scale: 0.9 }}>
            <BasketIcon />
            <div className="absolute flex items-center justify-center rounded-full"
              style={{ width: 17, height: 17, top: -1, right: -1, background: '#ff5b5b', border: '1.5px solid #1e1c18' }}>
              <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 9, fontWeight: 700, color: 'white', lineHeight: 1 }}>
                {basket.length}
              </span>
            </div>
          </motion.button>
        </div>

        {/* Right: Tap Out red pill */}
        <motion.button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 cursor-pointer"
          style={{
            background: '#c94040',
            border: '1px solid rgba(255,100,100,0.35)',
            boxShadow: '0 4px 18px rgba(201,64,64,0.5), inset 0 1px 0 rgba(255,200,200,0.15)',
            borderRadius: 999,
            paddingLeft: 18, paddingRight: 18,
            paddingTop: 12, paddingBottom: 12,
          }}
          whileTap={{ scale: 0.94 }}
        >
          <TapOutIcon />
          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, color: 'white', fontWeight: 600 }}>
            Tap Out
          </span>
        </motion.button>
      </div>
    </div>
  );
}
