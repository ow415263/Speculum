/**
 * Home — two-mode experience
 *
 * DISCOVERY mode (default):
 *   Header: logo | search pill | "Tap In" pill + count badge
 *   Filter chips: horizontal scrollable program filter
 *   Body: scrollable event/project cards
 *
 * TAPPED IN mode:
 *   Full-screen interactive map (no bottom nav — hidden by RootLayout)
 *   Top header: ← Exit Tap In | + Add Event
 *   Bottom: horizontal carousel of added events with directions + check-off
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Check, Navigation, Plus, Users, UserPlus, QrCode, MessageSquare, ChevronLeft, MapPin, Star, CheckCircle, Zap, Camera, Bookmark, ChevronDown } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import { InteractiveMap } from '../components/InteractiveMap';
import { gbcProjects, gbcPrograms, GBCProject, getProgramById } from '../data/mock';

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Convert a GBCProject into an Event-compatible object for the basket
function projectToEvent(p: GBCProject) {
  return {
    id: p.id,
    categoryId: p.programId,
    title: p.projectTitle,
    venue: `Booth ${p.boothNumber}`,
    neighborhood: 'GBC YES Show 2026',
    time: 'All Day',
    date: 'May 2026',
    price: 'Free',
    attendees: 0,
    description: p.description,
    image: p.coverImage,
    lat: 0,
    lng: 0,
    tags: p.tags,
  };
}

// Program color by ID
function programColor(id: string): string {
  return gbcPrograms.find((p) => p.id === id)?.color ?? '#888';
}

function programLabel(id: string): string {
  return gbcPrograms.find((p) => p.id === id)?.label ?? id;
}

// ─── Discovery Mode ───────────────────────────────────────────────────────────

function DiscoveryView({ onTapIn }: { onTapIn: () => void }) {
  const { basket, addToBasket, removeFromBasket, isInBasket } = useApp();
  const [searchVal, setSearchVal] = useState('');
  const [activeProgram, setActiveProgram] = useState<string | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = useState<'home' | 'profile'>('home');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('Footage');
  const [showLocationRadius, setShowLocationRadius] = useState(false);
  const [radiusValue, setRadiusValue] = useState(3);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);

  // ── Map peek / drag ────────────────────────────────────────────────────────
  const MAP_PEEK = 0.25; // 25% of screen — just a peek

  // Filter projects
  const filtered = gbcProjects.filter((p) => {
    const matchProgram = !activeProgram || p.programId === activeProgram;
    const matchSearch = !searchVal
      || p.projectTitle.toLowerCase().includes(searchVal.toLowerCase())
      || p.description.toLowerCase().includes(searchVal.toLowerCase())
      || p.tags.some((t) => t.toLowerCase().includes(searchVal.toLowerCase()));
    return matchProgram && matchSearch;
  });

  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: '#000',
      overflow: 'hidden',
    }}>

      {/* ── Left corner — Location Pulse & Radius Slider ─────────────────────── */}
      {!selectedProjectId && viewMode === 'home' ? (
        <div style={{ position: 'absolute', top: 52, left: 16, zIndex: 30, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div 
             onClick={() => setShowLocationRadius(!showLocationRadius)}
             style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <img
                 src="/@fs/Users/owencampbell/Downloads/Location.svg"
                 alt="Current Location"
                 style={{ width: 36, height: 36, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.4))' }}
               />
            </div>
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#ABABAB' }}>{radiusValue} km Away</span>
          </div>

          <AnimatePresence>
            {showLocationRadius && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                style={{
                  background: 'rgba(20,20,20,0.85)', backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16,
                  padding: '16px', width: 220,
                  display: 'flex', flexDirection: 'column', gap: 12,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#ABABAB', fontWeight: 600 }}>SEARCH RADIUS</span>
                   <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: 'white', fontWeight: 800 }}>{radiusValue} km Away</span>
                </div>
                
                <div style={{ position: 'relative', width: '100%', height: 30, display: 'flex', alignItems: 'center' }}>
                  <input
                    type="range"
                    min="1" max="50"
                    value={radiusValue}
                    onChange={(e) => {
                       const val = parseInt(e.target.value);
                       if (val !== radiusValue) {
                           try { navigator.vibrate?.(10); } catch(err) {} 
                       }
                       setRadiusValue(val);
                    }}
                    style={{
                       width: '100%', accentColor: '#62B788', cursor: 'grab', zIndex: 2
                    }}
                  />
                  <div style={{ position: 'absolute', top: 12, bottom: 12, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', pointerEvents:'none', padding: '0 6px' }}>
                     {[...Array(5)].map((_, i) => (
                       <div key={i} style={{ width: 2, height: 6, background: 'rgba(171,171,171,0.5)', borderRadius: 2 }} />
                     ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : !selectedProjectId && viewMode === 'profile' ? (
        <button
          onClick={() => setViewMode('home')}
          style={{
            position: 'absolute',
            top: 54, left: 16, zIndex: 30,
            width: 32, height: 32, borderRadius: '50%',
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', outline: 'none',
          }}
        >
          <ChevronLeft size={16} color="white" />
        </button>
      ) : null}

      {/* ── Tap In — fixed top-right overlay ────────────────────────────────── */}
      {!selectedProjectId && (
        <motion.button
          onClick={onTapIn}
          whileTap={{ scale: 0.91 }}
          style={{
            position: 'absolute',
            top: 54, right: 16,
            zIndex: 30,
            height: 35,
            background: '#C1B5FF', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 61, paddingLeft: 12, paddingRight: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            cursor: 'pointer', outline: 'none',
            boxShadow: '0px 2px 8px rgba(193, 181, 255, 0.4)',
            WebkitTapHighlightColor: 'transparent',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <span style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 14, fontWeight: 800, color: '#131313',
              letterSpacing: '0.28px',
            }}>tap in</span>
            {basket.length > 0 && (
              <span style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 14, fontWeight: 800, color: '#131313',
                letterSpacing: '0.28px',
              }}>({basket.length})</span>
            )}
          </div>
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginLeft: 3 }}>
            <path d="M1.00002 9.73097L6.6846 4.06227M9.73099 1L5.73097 1L3.73096 1M9.73099 1L9.73099 7.00003M9.73099 1L6.6846 4.06227M1.73096 1L3.73096 1M9.73099 9.00003V7.00003M3.73096 1L5.42049 1.00612C7.01178 1.01188 7.80687 2.93411 6.6846 4.06227M9.73099 7.00003L9.71806 5.30061C9.70607 3.7235 7.79687 2.94412 6.6846 4.06227" stroke="#131313" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.button>
      )}

      {/* ── Unified Scrolling Page ───────────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute', inset: 0,
          overflowY: (viewMode === 'home' && !selectedProjectId) ? 'hidden' : 'auto',
          display: 'flex', flexDirection: 'column',
          background: viewMode === 'home' ? '#000' : 'transparent'
        }}
        onScroll={(e) => setScrollY(e.currentTarget.scrollTop)}
      >
        {/* ── Map view logic ── */}
        {viewMode === 'home' ? (
          !selectedProjectId && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '25vh', zIndex: 0, overflow: 'hidden' }}>
              <InteractiveMap hideControls={true} />
              {/* Faded gradient overlay to blend map top into black */}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 25%, rgba(0,0,0,0) 60%, rgba(0,0,0,1) 100%)' }} />
            </div>
          )
        ) : (
          <div
            style={{
              height: `${MAP_PEEK * 100}vh`,
              position: 'relative',
              flexShrink: 0, overflow: 'hidden', zIndex: 10
            }}
          >
            <div style={{ position: 'absolute', inset: 0 }}>
              <InteractiveMap hideControls={true} />
            </div>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%', background: 'linear-gradient(0deg, #000 0%, rgba(0,0,0,0) 100%)', pointerEvents: 'none' }} />
          </div>
        )}

        {/* ── Content panel ────────────────────────────────────────────────────── */}
        <div
          style={{
            flex: 1, display: (viewMode === 'home' && !selectedProjectId) ? 'flex' : 'block', flexDirection: 'column',
            overflow: 'visible', position: 'relative', zIndex: 1,
            marginTop: (viewMode === 'home' && !selectedProjectId) ? '25vh' : 0,
            paddingTop: selectedProjectId ? 56 : 0,
          }}
        >
          {viewMode === 'home' ? (
            <>
              {selectedProjectId ? (
                <EventPreview
                  project={gbcProjects.find(p => p.id === selectedProjectId)!}
                  onBack={() => setSelectedProjectId(null)}
                  allProjects={gbcProjects}
                />
              ) : (
                <>

                  {/* ── Sticky Search & Filters Wrapper ── */}
                  <div style={{ position: 'sticky', top: '25vh', zIndex: 15, background: '#000' }}>
                    {/* ── Top Header Text & Icons ── */}
                    <div style={{
                      paddingTop: 16, paddingBottom: 4, flexShrink: 0,
                      paddingLeft: 16, paddingRight: 16,
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    }}>
                       <div style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, fontWeight: 500, color: '#c2c2c2' }}>What's on tn?</span>
                          <ChevronDown size={14} color="#BFBFBF" strokeWidth={2.5} />
                       </div>

                       <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
                          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, fontWeight: 700, color: '#ABABAB' }}>
                            {filtered.length > 0 ? `${currentEventIndex + 1}/${filtered.length}` : '0/0'}
                          </span>
                       </div>

                       <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <input 
                              ref={inputRef}
                              value={searchVal}
                              onChange={(e) => setSearchVal(e.target.value)}
                              style={{ display: 'none' }} // functionally hidden unless toggled
                          />
                          <Search size={20} color="#BFBFBF" strokeWidth={2.5} style={{ cursor: 'pointer' }} onClick={() => {}} />
                          <Bookmark size={20} color="#BFBFBF" strokeWidth={2.5} style={{ cursor: 'pointer' }} />
                       </div>
                    </div>

                    {/* ── Separate Underline with Padding ── */}
                    <div style={{ padding: '0 16px', marginTop: 4, marginBottom: 12 }}>
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.45)' }} />
                    </div>


                  </div> {/* <-- Closes Sticky Search & Filters Wrapper */}

                  {/* ── Recommended Events Carousel ── */}
                  <div style={{
                    flex: 1,
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 94px)',
                    position: 'relative'
                  }}>
                    {filtered.length > 0 && (
                      <RecommendedCarousel
                        projects={filtered.slice(0, 10)}
                        onSelect={setSelectedProjectId}
                        basket={basket}
                        inBasketCheck={isInBasket}
                        onAdd={(p: any) => addToBasket(projectToEvent(p))}
                        onRemove={(id: string) => removeFromBasket(id)}
                        onIndexChange={setCurrentEventIndex}
                      />
                    )}
                  </div>

                  {/* ── Event list (Backburner) ── */}
                  <div style={{ display: 'none' }}>
                    <div style={{
                      flex: 1, paddingLeft: 16, paddingRight: 16,
                      paddingBottom: 'max(env(safe-area-bottom, 0px), 90px)',
                      display: 'flex', flexDirection: 'column', gap: 12,
                    }}>
                      {filtered.map((project, i) => (
                        <div key={project.id} onClick={() => setSelectedProjectId(project.id)} style={{ cursor: 'pointer' }}>
                          <DesignProjectCard
                            project={project} index={i}
                            inBasket={isInBasket(project.id)}
                            onAdd={() => addToBasket(projectToEvent(project))}
                            onRemove={() => removeFromBasket(project.id)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div style={{
              flex: 1,
              marginTop: -44, // Straddle the map bounds by lifting the scroll container
              padding: '0 24px 40px',
              display: 'block'
            }}>
              {/* Header: Avatar, Name, Bio, Edit Button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200"
                  alt="Profile"
                  style={{
                    width: 86, height: 86, borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid rgba(255,255,255,0.15)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.7)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontFamily: "'Office Times Round', 'Cormorant Garamond', serif", fontSize: 18, color: 'white' }}>You</span>
                      <span style={{ background: '#329783', borderRadius: '50%', width: 12, height: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Check size={8} color="black" strokeWidth={3} />
                      </span>
                    </div>
                    <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#9a9a9a', marginTop: 4, lineHeight: 1.4, paddingRight: 8 }}>
                      Rorem ipsum dolor sit amet, consectetur adipiscing elit.
                    </p>
                  </div>
                  <button style={{
                    flexShrink: 0, padding: '4px 10px',
                    border: '1px solid rgba(255,255,255,0.2)', borderRadius: 20,
                    background: 'transparent', color: 'white',
                    fontSize: 10, fontWeight: 500, fontFamily: 'Rethink Sans, sans-serif'
                  }}>
                    Edit Profile
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, padding: '0 8px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Office Times Round', 'Cormorant Garamond', serif", fontSize: 20, color: 'white' }}>280</div>
                  <div style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#9a9a9a', marginTop: 4 }}>Points</div>
                </div>
                <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.15)', transform: 'skewX(-15deg)' }} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Office Times Round', 'Cormorant Garamond', serif", fontSize: 20, color: 'white' }}>45</div>
                  <div style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#9a9a9a', marginTop: 4 }}>Connections</div>
                </div>
                <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.15)', transform: 'skewX(-15deg)' }} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Office Times Round', 'Cormorant Garamond', serif", fontSize: 20, color: 'white' }}>3</div>
                  <div style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#9a9a9a', marginTop: 4 }}>Tap In's</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div style={{ marginTop: 24, padding: '0 8px' }}>
                <div style={{ height: 2, background: 'rgba(255,255,255,0.1)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '79%', height: '100%', background: 'white' }} />
                  <div style={{ position: 'absolute', top: '50%', left: '79%', transform: 'translate(-50%, -50%)', width: 10, height: 10, background: 'white', borderRadius: 1 }} />
                </div>
                <div style={{ textAlign: 'right', fontFamily: 'Rethink Sans, sans-serif', fontSize: 10, color: '#9a9a9a', marginTop: 8 }}>
                  79% Complete
                </div>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 32, paddingBottom: 16, overflowX: 'auto', scrollbarWidth: 'none' }}>
                {['Footage', 'Past Experiences', 'Movement'].map((tab) => (
                  <div
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      color: activeTab === tab ? 'white' : '#9a9a9a',
                      fontSize: 13, fontWeight: activeTab === tab ? 600 : 400,
                      fontFamily: 'Rethink Sans, sans-serif',
                      position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                      cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap'
                    }}
                  >
                    <span>{tab}</span>
                    {activeTab === tab && (
                      <motion.svg
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        width="100%" height="4" viewBox="0 0 60 4" fill="none" preserveAspectRatio="none"
                        style={{ position: 'absolute', bottom: -2, left: 0, right: 0, overflow: 'visible' }}
                      >
                        <motion.path
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.4, ease: "easeInOut" }}
                          d="M1 2C3.5 0.5 5.5 3.5 8 2C10.5 0.5 12.5 3.5 15 2C17.5 0.5 19.5 3.5 22 2C24.5 0.5 26.5 3.5 29 2C31.5 0.5 33.5 3.5 36 2C38.5 0.5 40.5 3.5 43 2C45.5 0.5 47.5 3.5 50 2C52.5 0.5 54.5 3.5 57 2"
                          stroke="white" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke"
                        />
                      </motion.svg>
                    )}
                  </div>
                ))}
              </div>

              {/* Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
                <div style={{ height: 140, background: '#1c1c1e', borderRadius: 8 }} />
                <div style={{ height: 120, background: '#1c1c1e', borderRadius: 8 }} />
                <div style={{ height: 130, background: '#1c1c1e', borderRadius: 8 }} />
                <div style={{ height: 160, background: '#1c1c1e', borderRadius: 8 }} />
                <div style={{ height: 140, background: '#1c1c1e', borderRadius: 8 }} />
                <div style={{ height: 140, background: '#1c1c1e', borderRadius: 8 }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EventPreview({ project, onBack, allProjects }: { project: GBCProject; onBack: () => void; allProjects: GBCProject[] }) {
  const { isVisited, markVisited, rateProject, getRating, savePhoto, capturedPhotos, awardXP, basket, addToBasket, removeFromBasket, isInBasket } = useApp();
  const program = getProgramById(project.programId)!;

  const [hoverStar, setHoverStar] = useState(0);
  const [localRating, setLocalRating] = useState(getRating(project.id));
  const [localPhoto, setLocalPhoto] = useState<string | null>(capturedPhotos[project.id] ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visited = isVisited(project.id);
  const color = program?.color ?? '#ff5b5b';
  const inBasket = isInBasket(project.id);

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setLocalPhoto(dataUrl);
      savePhoto(project.id, dataUrl);
      if (!visited) awardXP('TAKE_PHOTO', 'Photo captured', project.id);
    };
    reader.readAsDataURL(file);
  };

  const handleRate = (stars: number) => {
    setLocalRating(stars);
    rateProject(project.id, stars);
    try { navigator.vibrate?.(12); } catch (_) { }
    if (!visited) awardXP('RATE_PROJECT', 'Project rated', project.id);
  };

  const handleTapIn = () => {
    setSubmitting(true);
    try { navigator.vibrate?.([20, 10, 30, 10, 50]); } catch (_) { }
    markVisited(project.id);
    awardXP('VISIT_BOOTH', `Tapped in · ${project.projectTitle}`, project.id);
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 }, colors: [color, '#ffffff', '#ff5b5b'] });
    setTimeout(() => setSubmitting(false), 600);
  };

  const handleToggleBasket = () => {
    if (inBasket) {
      removeFromBasket(project.id);
    } else {
      addToBasket(projectToEvent(project));
      try { navigator.vibrate?.(10); } catch (_) { }
    }
  };

  const canSubmit = localRating > 0 && !visited;

  return (
    <>
      <AnimatePresence>
        {mapExpanded && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            style={{
               position: 'fixed', inset: 0, zIndex: 9999, background: '#000',
               display: 'flex', flexDirection: 'column'
            }}
          >
            <div style={{ position: 'absolute', top: 56, right: 16, zIndex: 10000 }}>
               <button onClick={() => setMapExpanded(false)} style={{
                  background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.2)', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(8px)'
               }}>
                 <X size={18} color="white" />
               </button>
            </div>
            <div style={{ flex: 1, position: 'relative' }}>
               <InteractiveMap hideControls={false} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{
        position: 'sticky', top: 56, zIndex: 20,
        marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 12, pointerEvents: 'none',
        paddingLeft: 16, paddingRight: 16,
      }}>
        <button onClick={onBack} style={{
          pointerEvents: 'auto', background: 'rgba(0,0,0,0.5)', borderRadius: '50%',
          width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', cursor: 'pointer', flexShrink: 0
        }}>
          <ChevronLeft size={18} color="white" />
        </button>
        <p style={{
          flex: 1,
          fontFamily: "'Office Times Round', 'Cormorant Garamond', serif",
          fontSize: 24, fontWeight: 400, color: '#fff1f1',
          letterSpacing: '0.02em', lineHeight: 1.2,
          textShadow: '0 2px 16px rgba(0,0,0,0.95)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          pointerEvents: 'auto',
        }}>
          {project.projectTitle}
        </p>
        <button onClick={handleToggleBasket} style={{
          pointerEvents: 'auto', background: inBasket ? '#fff1f1' : 'rgba(0,0,0,0.5)', borderRadius: '50%',
          width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', cursor: 'pointer', flexShrink: 0
        }}>
          {inBasket ? <Check size={16} color="#000" strokeWidth={3} /> : <Plus size={16} color="white" />}
        </button>
      </div>

      <div style={{ padding: '0 20px', paddingBottom: 120 }}>
        {/* Central Barometer Graphic */}
        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: 24, marginTop: 10 }}>
           <img src="/@fs/Users/owencampbell/Downloads/barometer.svg" alt="Event Barometer" style={{ width: '100%', maxWidth: 300, objectFit: 'contain' }} />
        </div>

        {/* Expandable Mini Map */}
        <div 
          onClick={() => setMapExpanded(true)}
          style={{ 
            width: '100%', height: 140, borderRadius: 16, overflow: 'hidden', position: 'relative', marginBottom: 24,
            border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' 
          }}
        >
           <InteractiveMap hideControls={true} />
           <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 50%)', pointerEvents: 'none', display: 'flex', alignItems: 'flex-end', padding: 12 }}>
              <span style={{ fontFamily: 'Rethink Sans', color: 'white', fontSize: 13, fontWeight: 700 }}>Tap to expand interactive map ✨</span>
           </div>
        </div>

        {/* Title + booth */}
        <div style={{ paddingBottom: 16 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.06)' }}>
              <MapPin size={12} color={color} />
              <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Booth {project.boothNumber}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.06)' }}>
              <Users size={12} color={color} />
              <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                {project.teamMembers.length} member{project.teamMembers.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
          {project.tags.map((tag) => (
            <span key={tag} style={{ padding: '4px 12px', borderRadius: 999, background: `${color}14`, border: `1px solid ${color}30`, fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color, fontWeight: 600 }}>
              #{tag}
            </span>
          ))}
        </div>

        {/* Description */}
        <div style={{ padding: 16, borderRadius: 16, marginBottom: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 1.7 }}>
            {project.description}
          </p>
        </div>

        {/* Team */}
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
            The Team
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: project.teamMembers.length === 1 ? '1fr' : '1fr 1fr', gap: 10 }}>
            {project.teamMembers.map((member) => (
              <div key={member.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <img src={member.avatar} alt={member.name} style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${color}33`, flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, fontWeight: 700, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {member.name}
                  </p>
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.38)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Horizontal Slider */}
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
            You Might Also Like
          </p>
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
             {allProjects.filter(p => p.id !== project.id).slice(0, 4).map(rec => (
                <div key={rec.id} style={{
                   width: 160, flexShrink: 0, background: 'rgba(255,255,255,0.04)', borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)'
                }}>
                   <img src={`https://picsum.photos/seed/${rec.id}/200/120`} style={{ width: '100%', height: 90, objectFit: 'cover' }} />
                   <div style={{ padding: 12 }}>
                      <p style={{ fontFamily: 'Rethink Sans', fontSize: 13, fontWeight: 700, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{rec.projectTitle}</p>
                      <p style={{ fontFamily: 'Rethink Sans', fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>Booth {rec.boothNumber}</p>
                   </div>
                </div>
             ))}
          </div>
        </div>

        {/* CHECK-IN SECTION */}
        {visited ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 20, borderRadius: 20, background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.2)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircle size={20} color="#00ff88" />
              <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, fontWeight: 700, color: '#00ff88' }}>You tapped in at this booth</p>
            </div>
            {localPhoto && <img src={localPhoto} alt="Your capture" style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 12, border: '1px solid rgba(0,255,136,0.2)' }} />}
            {localRating > 0 && (
              <div style={{ display: 'flex', gap: 4 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={20} fill={s <= localRating ? color : 'transparent'} color={s <= localRating ? color : 'rgba(255,255,255,0.2)'} strokeWidth={1.5} />
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <div style={{ padding: 20, borderRadius: 20, background: `${color}08`, border: `1px solid ${color}25`, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ position: 'relative', width: 28, height: 28 }}>
                {[1, 2].map((i) => (
                  <motion.div key={i} animate={{ scale: [1, 2.2], opacity: [0.6, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.5 }} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `1.5px solid ${color}70` }} />
                ))}
                <div style={{ position: 'absolute', inset: '25%', borderRadius: '50%', background: color }} />
              </div>
              <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>You're at this booth — experience it</p>
            </div>
            <div>
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handlePhotoCapture} />
              <motion.button onClick={() => fileInputRef.current?.click()} whileTap={{ scale: 0.97 }} style={{ width: '100%', padding: '14px 0', borderRadius: 14, background: localPhoto ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.06)', border: `1px solid ${localPhoto ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.10)'}`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                {localPhoto ? (
                  <>
                    <CheckCircle size={16} color="#00ff88" />
                    <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, fontWeight: 700, color: '#00ff88' }}>Photo captured — tap to retake</span>
                  </>
                ) : (
                  <>
                    <Camera size={18} color="rgba(255,255,255,0.7)" />
                    <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>Capture your experience</span>
                  </>
                )}
              </motion.button>
              <AnimatePresence>
                {localPhoto && (
                  <motion.img initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 140 }} exit={{ opacity: 0, height: 0 }} src={localPhoto} alt="Preview" style={{ width: '100%', objectFit: 'cover', borderRadius: 10, marginTop: 8, border: `1px solid ${color}30` }} />
                )}
              </AnimatePresence>
            </div>
            <div>
              <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 10 }}>Rate this project</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <motion.button key={s} whileTap={{ scale: 0.8 }} onPointerEnter={() => setHoverStar(s)} onPointerLeave={() => setHoverStar(0)} onClick={() => handleRate(s)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}>
                    <motion.div animate={{ scale: s <= (hoverStar || localRating) ? 1.15 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                      <Star size={30} fill={s <= (hoverStar || localRating) ? color : 'transparent'} color={s <= (hoverStar || localRating) ? color : 'rgba(255,255,255,0.2)'} strokeWidth={1.5} />
                    </motion.div>
                  </motion.button>
                ))}
              </div>
            </div>
            <motion.button onClick={handleTapIn} disabled={!canSubmit} whileTap={canSubmit ? { scale: 0.97 } : {}} style={{ width: '100%', padding: '16px 0', borderRadius: 16, cursor: canSubmit ? 'pointer' : 'not-allowed', border: 'none', outline: 'none', background: canSubmit ? `linear-gradient(135deg, ${program.gradient[0]}, ${program.gradient[1]})` : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'background 0.25s ease', boxShadow: canSubmit ? `0 4px 20px ${color}40` : 'none' }}>
              <AnimatePresence mode="wait">
                {submitting ? (
                  <motion.div key="submitting" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Zap size={20} color="white" fill="white" /></motion.div>
                ) : (
                  <motion.span key="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 16, fontWeight: 800, color: canSubmit ? 'white' : 'rgba(255,255,255,0.25)', letterSpacing: '-0.02em' }}>{canSubmit ? 'Tap In ✦' : localRating === 0 ? 'Rate to tap in' : 'Already tapped in'}</motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.25)', textAlign: 'center' }}>Earns +50 XP toward your Speculum allowlist</p>
          </div>
        )}
      </div>
    </>
  );
}

function DiscoveryChip({ label, active, onClick }: {
  label: string; active: boolean; onClick: () => void;
}) {
  return (
    <button onClick={onClick} style={{
      flexShrink: 0, paddingLeft: 10, paddingRight: 10, paddingTop: 6, paddingBottom: 6,
      borderRadius: 21,
      background: active ? '#131313' : '#070707',
      border: `1px solid ${active ? 'white' : '#b3b3b3'}`,
      fontFamily: 'Rethink Sans, sans-serif', fontSize: 13,
      fontWeight: active ? 600 : 400, color: active ? 'white' : '#9a9a9a',
      cursor: 'pointer', outline: 'none', transition: 'all 0.12s ease',
      WebkitTapHighlightColor: 'transparent', whiteSpace: 'nowrap',
    }}>
      {label}
    </button>
  );
}

function RecommendedCarousel({ projects, onSelect, basket, onAdd, onRemove, inBasketCheck, onIndexChange }: any) {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 40;
    if (info.offset.x < -swipeThreshold && activeIndex < projects.length - 1) {
      const next = activeIndex + 1;
      setActiveIndex(next);
      onIndexChange?.(next);
    } else if (info.offset.x > swipeThreshold && activeIndex > 0) {
      const next = activeIndex - 1;
      setActiveIndex(next);
      onIndexChange?.(next);
    }
  };

  if (projects.length === 0) return null;

  return (
    <div style={{ position: 'relative', height: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {projects.map((project: any, index: number) => {
        const isActive = index === activeIndex;
        const offset = index - activeIndex;
        const color = programColor(project.programId);
        const label = programLabel(project.programId);
        const rawMembers = project.teamMembers?.slice(0, 3) ?? [];
        const initials = rawMembers.length > 0
          ? rawMembers.map((m: any) => (typeof m === 'string' ? m : m.name ?? '?')[0]?.toUpperCase() ?? '?')
          : ['A', 'F', 'J'];
        const avatarColors = ['#4D64C4', '#4155a6', '#354587'];
        const inBasket = inBasketCheck(project.id);

        let screenWidth = window.innerWidth > 0 ? window.innerWidth : 390;

        return (
          <motion.div
            key={project.id}
            drag={isActive ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            initial={false}
            animate={{
              x: offset * (screenWidth * 0.72),
              scale: isActive ? 1 : 0.88,
              opacity: Math.abs(offset) > 1 ? 0 : (isActive ? 1 : 0.5),
              zIndex: projects.length - Math.abs(offset),
              rotateY: offset * -8
            }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            style={{
              position: 'absolute',
              width: '82%',
              maxWidth: 340,
              aspectRatio: '341/491',
              cursor: isActive ? 'grab' : 'pointer',
              display: 'flex', flexDirection: 'column'
            }}
            onClick={() => {
              if (isActive) onSelect(project.id);
              else {
                setActiveIndex(index);
                onIndexChange?.(index);
              }
            }}
          >
            {/* Housing Background */}
            <svg width="100%" height="100%" viewBox="0 0 341 491" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.4))' }}>
              <defs>
                <clipPath id={`card-clip-${project.id}`}>
                  <path d="M0.5 12.5V477.54C0.5 485.528 8.18727 491.275 15.899 489.193C130.486 458.25 211.261 461.937 325.491 489.757C333.098 491.61 340.5 485.887 340.5 478.057V12.5C340.5 5.87258 335.127 0.5 328.5 0.5H255.5H213H170.5H128H85.5H12.5C5.87258 0.5 0.5 5.87257 0.5 12.5Z" />
                </clipPath>
                 <linearGradient id={`image-fade-${project.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#131313" />
                    <stop offset="30%" stopColor="transparent" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0.8)" />
                 </linearGradient>
              </defs>
              
              <path d="M0.5 12.5V477.54C0.5 485.528 8.18727 491.275 15.899 489.193C130.486 458.25 211.261 461.937 325.491 489.757C333.098 491.61 340.5 485.887 340.5 478.057V12.5C340.5 5.87258 335.127 0.5 328.5 0.5H255.5H213H170.5H128H85.5H12.5C5.87258 0.5 0.5 5.87257 0.5 12.5Z" fill="#131313" stroke="#535353" />
              
              <image 
                 href={`https://picsum.photos/seed/${project.id}/400/300`}
                 x="0" y="240" width="341" height="251" 
                 preserveAspectRatio="xMidYMid slice" 
                 clipPath={`url(#card-clip-${project.id})`}
                 style={{ opacity: 0.65, mixBlendMode: 'luminosity' }}
              />
              <rect x="0" y="240" width="341" height="251" fill={`url(#image-fade-${project.id})`} clipPath={`url(#card-clip-${project.id})`} />
            </svg>

            {/* Content */}
            <div style={{ position: 'relative', zIndex: 1, padding: '32px 28px', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ flex: 1, minWidth: 0, paddingRight: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                    <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, fontWeight: 700, color }}>{label}</span>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#7e7e7e', flexShrink: 0 }} />
                    <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#979797' }}>Booth {project.boothNumber}</span>
                  </div>
                  <h2 style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 26, fontWeight: 700, color: '#fff', marginBottom: 8, lineHeight: 1.15 }}>{project.projectTitle}</h2>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, color: '#b7b7b7', lineHeight: 1.45,
                    display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                  }}>
                    {project.description}
                  </p>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (inBasket) onRemove(project.id);
                    else { onAdd(project); try { navigator.vibrate?.(10); } catch (_) { } }
                  }}
                  style={{
                    pointerEvents: 'auto', background: inBasket ? '#fff1f1' : 'rgba(0,0,0,0.5)', borderRadius: '50%',
                    width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', cursor: 'pointer', flexShrink: 0,
                  }}
                >
                  {inBasket ? <Check size={18} color="#000" strokeWidth={3} /> : <Plus size={18} color="white" strokeWidth={2.5} />}
                </button>
              </div>

              <div style={{ flex: 1 }} />

              {/* Bottom bar inside carousel card */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {initials.map((init: string, i: number) => (
                    <div key={i} style={{
                      width: 28, height: 28, borderRadius: 27,
                      background: avatarColors[i % avatarColors.length],
                      border: '1.5px solid #131313',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      marginRight: i < initials.length - 1 ? -6 : 0,
                      position: 'relative', zIndex: initials.length - i,
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}>
                      <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, fontWeight: 700, color: '#fff' }}>{init}</span>
                    </div>
                  ))}
                  
                  {/* Dynamic Attendance Counter */}
                  <div style={{
                    marginLeft: 10,
                    padding: '4px 10px', borderRadius: 20,
                    background: 'rgba(211, 196, 219, 0.15)',
                    border: '1px solid rgba(211, 196, 219, 0.3)'
                  }}>
                    <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, fontWeight: 600, color: '#D3C4DB' }}>
                      {project.teamMembers?.length > 0 ? `${project.teamMembers.length} going` : '3 going'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function DesignProjectCard({ project, index, inBasket, onAdd, onRemove }: {
  project: GBCProject; index: number; inBasket: boolean; onAdd: () => void; onRemove: () => void;
}) {
  const color = programColor(project.programId);
  const label = programLabel(project.programId);
  const rawMembers = project.teamMembers?.slice(0, 3) ?? [];
  const initials: string[] = rawMembers.length > 0
    ? rawMembers.map((m) => (typeof m === 'string' ? m : (m as { name?: string }).name ?? '?')[0]?.toUpperCase() ?? '?')
    : ['A', 'F', 'J'];
  const avatarColors = ['#454931', '#314931', '#314945'];


  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, type: 'spring', stiffness: 320, damping: 28 }}
      style={{
        background: '#131313', border: '1px solid #747474',
        borderRadius: 28, padding: 16,
        display: 'flex', flexDirection: 'column', gap: 12, flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 10, fontWeight: 600, color }}>{label}</span>
            <div style={{ width: 3, height: 3, borderRadius: '50%', background: '#7e7e7e', flexShrink: 0 }} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 10, color: '#7e7e7e' }}>Booth {project.boothNumber}</span>
          </div>
          <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, fontWeight: 500, color: 'white', marginBottom: 4 }}>
            {project.projectTitle}
          </p>
          <p style={{
            fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#b7b7b7', lineHeight: 1.5,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {project.description}
          </p>
        </div>
        <div style={{ flexShrink: 0, width: 27, height: 27, borderRadius: 6, background: color, opacity: 0.85 }} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {initials.map((initial, i) => (
            <div key={i} style={{
              width: 24, height: 24, borderRadius: 27,
              background: avatarColors[i % avatarColors.length],
              border: '1px solid #343434',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginRight: i < initials.length - 1 ? -5 : 0,
              position: 'relative', zIndex: initials.length - i,
            }}>
              <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, fontWeight: 500, color: 'white' }}>{initial}</span>
            </div>
          ))}

        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (inBasket) {
              onRemove();
            } else {
              onAdd();
              try { navigator.vibrate?.(10); } catch (_) { }
            }
          }}
          style={{
            pointerEvents: 'auto', background: inBasket ? '#fff1f1' : 'rgba(0,0,0,0.5)', borderRadius: '50%',
            width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', cursor: 'pointer', flexShrink: 0
          }}
        >
          {inBasket ? <Check size={16} color="#000" strokeWidth={3} /> : <Plus size={16} color="white" />}
        </button>
      </div>
    </motion.div>
  );
}


// ─── Tapped In Mode ────────────────────────────────────────────────────────────

function TappedInView({ onExit }: { onExit: () => void }) {
  const { basket, addToBasket, removeFromBasket, toggleBasketCheck, isInBasket } = useApp();
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);

  const glassPill: React.CSSProperties = {
    background: 'rgba(0,0,0,0.68)',
    border: '1px solid rgba(255,255,255,0.14)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    borderRadius: 999,
    boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
  };

  const openMaps = (boothNumber: string, title: string) => {
    const query = encodeURIComponent(`GBC YES Show 2026 Booth ${boothNumber} ${title}`);
    window.open(`https://maps.apple.com/?q=${query}`, '_blank');
  };

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* Full-bleed map */}
      <InteractiveMap />

      {/* ── Focused header ──────────────────────────────────────────────── */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30,
        display: 'flex', alignItems: 'center', gap: 8,
        paddingTop: 'max(env(safe-area-inset-top, 0px), 52px)',
        paddingLeft: 14, paddingRight: 14, paddingBottom: 12,
        background: 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, transparent 100%)',
      }}>
        {/* Friends button */}
        <motion.button
          onClick={() => setFriendsOpen(true)}
          whileTap={{ scale: 0.9 }}
          style={{
            ...glassPill,
            display: 'flex', alignItems: 'center', gap: 6,
            paddingLeft: 12, paddingRight: 14,
            paddingTop: 9, paddingBottom: 9,
            cursor: 'pointer', outline: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <Users size={14} color="rgba(255,255,255,0.85)" strokeWidth={2} />
          <span style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.85)',
          }}>
            Friends
          </span>
        </motion.button>

        <div style={{ flex: 1 }} />

        {/* Tap Out pill — replaces the old badge + Exit button */}
        <motion.button
          onClick={onExit}
          whileTap={{ scale: 0.93 }}
          style={{
            ...glassPill,
            display: 'flex', alignItems: 'center', gap: 7,
            paddingLeft: 12, paddingRight: 14,
            paddingTop: 9, paddingBottom: 9,
            cursor: 'pointer', outline: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          {/* Pulsing red dot */}
          <div style={{ position: 'relative', width: 8, height: 8, flexShrink: 0 }}>
            <motion.div
              animate={{ scale: [1, 1.9, 1], opacity: [1, 0, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute', inset: 0,
                borderRadius: '50%',
                background: '#c0392b',
                opacity: 0.5,
              }}
            />
            <div style={{
              position: 'absolute', inset: 1,
              borderRadius: '50%',
              background: '#c0392b',
            }} />
          </div>
          <span style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.9)',
            letterSpacing: '0.01em',
          }}>
            Tap Out
          </span>
        </motion.button>

        {/* + Add Event */}
        <motion.button
          onClick={() => setAddSheetOpen(true)}
          whileTap={{ scale: 0.92 }}
          style={{
            ...glassPill,
            display: 'flex', alignItems: 'center', gap: 5,
            paddingLeft: 11, paddingRight: 13,
            paddingTop: 9, paddingBottom: 9,
            cursor: 'pointer', outline: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <Plus size={13} color="rgba(255,255,255,0.85)" strokeWidth={2.5} />
          <span style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.85)',
          }}>
            Add
          </span>
        </motion.button>
      </div>

      {/* ── Event carousel (bottom) ─────────────────────────────────────── */}
      <AnimatePresence>
        {basket.length > 0 && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 30,
              paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 20px)',
            }}
          >
            {/* Progress indicator */}
            <div style={{
              display: 'flex', justifyContent: 'center', gap: 5, marginBottom: 8,
            }}>
              <span style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 11, color: 'rgba(255,255,255,0.5)',
                background: 'rgba(0,0,0,0.5)',
                padding: '3px 10px', borderRadius: 999,
                backdropFilter: 'blur(8px)',
              }}>
                {basket.filter((i) => i.checked).length}/{basket.length} checked off
              </span>
            </div>

            {/* Horizontal scrollable carousel */}
            <div style={{
              display: 'flex', gap: 10, overflowX: 'auto',
              paddingLeft: 14, paddingRight: 14,
              scrollSnapType: 'x mandatory',
              scrollbarWidth: 'none',
            }}>
              {basket.map((item, i) => (
                <EventCarouselCard
                  key={item.event.id}
                  item={item}
                  index={i}
                  onCheck={() => toggleBasketCheck(item.event.id)}
                  onDirections={() => openMaps(item.event.venue, item.event.title)}
                  onRemove={() => removeFromBasket(item.event.id)}
                />
              ))}

              {/* + Add more card */}
              <motion.div
                style={{
                  flexShrink: 0, width: 110, scrollSnapAlign: 'start',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px dashed rgba(255,255,255,0.2)',
                  borderRadius: 16,
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 6,
                  cursor: 'pointer', padding: '16px 12px',
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setAddSheetOpen(true)}
              >
                <Plus size={18} color="rgba(255,255,255,0.35)" strokeWidth={1.5} />
                <span style={{
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 11, color: 'rgba(255,255,255,0.35)',
                  textAlign: 'center', lineHeight: 1.3,
                }}>
                  Add event
                </span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state CTA if no events yet */}
      {basket.length === 0 && (
        <div style={{
          position: 'absolute', bottom: 'max(env(safe-area-inset-bottom, 0px), 28px)',
          left: 0, right: 0, display: 'flex', justifyContent: 'center',
          zIndex: 30,
        }}>
          <motion.button
            onClick={() => setAddSheetOpen(true)}
            whileTap={{ scale: 0.94 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              ...glassPill,
              display: 'flex', alignItems: 'center', gap: 8,
              paddingLeft: 20, paddingRight: 20,
              paddingTop: 14, paddingBottom: 14,
              cursor: 'pointer', outline: 'none',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <Plus size={16} color="rgba(255,255,255,0.85)" strokeWidth={2} />
            <span style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.85)',
            }}>
              Add events to explore
            </span>
          </motion.button>
        </div>
      )}

      {/* ── Add Event bottom sheet ──────────────────────────────────────── */}
      <AnimatePresence>
        {addSheetOpen && (
          <AddEventSheet
            onClose={() => setAddSheetOpen(false)}
            isInBasket={isInBasket}
            onAdd={(p) => addToBasket(projectToEvent(p))}
            onRemove={removeFromBasket}
          />
        )}
      </AnimatePresence>

      {/* ── Friends modal (top-down) ─────────────────────────────────────── */}
      <AnimatePresence>
        {friendsOpen && (
          <FriendsModal onClose={() => setFriendsOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}


function EventCarouselCard({ item, index, onCheck, onDirections, onRemove }: {
  item: { event: ReturnType<typeof projectToEvent>; checked: boolean };
  index: number;
  onCheck: () => void;
  onDirections: () => void;
  onRemove: () => void;
}) {
  const color = programColor(item.event.categoryId);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20, scale: 0.9 }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 320, damping: 28 }}
      style={{
        flexShrink: 0, width: 200, scrollSnapAlign: 'start',
        background: item.checked
          ? 'rgba(22,163,74,0.12)'
          : 'rgba(10,10,10,0.85)',
        border: `1px solid ${item.checked ? 'rgba(22,163,74,0.35)' : 'rgba(255,255,255,0.12)'}`,
        borderRadius: 16,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
      }}
    >
      {/* Color accent bar */}
      <div style={{ height: 3, background: item.checked ? '#16a34a' : color }} />

      <div style={{ padding: '10px 12px' }}>
        {/* Program label + booth */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 9, fontWeight: 700, letterSpacing: '0.07em',
            color: item.checked ? '#16a34a' : color, textTransform: 'uppercase',
          }}>
            {programLabel(item.event.categoryId)}
          </span>
          <span style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontSize: 9, color: 'rgba(255,255,255,0.35)',
          }}>
            {item.event.venue}
          </span>
        </div>

        {/* Title */}
        <p style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 18, fontWeight: 700,
          color: item.checked ? 'rgba(255,255,255,0.45)' : 'white',
          letterSpacing: '-0.01em', lineHeight: 1.15,
          marginBottom: 10,
          textDecoration: item.checked ? 'line-through' : 'none',
        }}>
          {item.event.title}
        </p>

        {/* Action row */}
        <div style={{ display: 'flex', gap: 6 }}>
          {/* Check off */}
          <motion.button
            onClick={onCheck}
            whileTap={{ scale: 0.88 }}
            style={{
              flex: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
              paddingTop: 7, paddingBottom: 7,
              borderRadius: 999,
              background: item.checked ? 'rgba(22,163,74,0.25)' : 'rgba(255,255,255,0.07)',
              border: `1px solid ${item.checked ? 'rgba(22,163,74,0.5)' : 'rgba(255,255,255,0.12)'}`,
              cursor: 'pointer', outline: 'none',
            }}
          >
            <Check size={11} color={item.checked ? '#16a34a' : 'rgba(255,255,255,0.5)'} strokeWidth={2.5} />
            <span style={{
              fontFamily: 'Rethink Sans, sans-serif',
              fontSize: 10, fontWeight: 700,
              color: item.checked ? '#16a34a' : 'rgba(255,255,255,0.5)',
            }}>
              {item.checked ? 'Done' : 'Check'}
            </span>
          </motion.button>

          {/* Directions */}
          <motion.button
            onClick={onDirections}
            whileTap={{ scale: 0.88 }}
            style={{
              width: 30,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.12)',
              cursor: 'pointer', outline: 'none',
            }}
          >
            <Navigation size={11} color="rgba(255,255,255,0.5)" strokeWidth={2} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Add Event Sheet ───────────────────────────────────────────────────────────

function AddEventSheet({ onClose, isInBasket, onAdd, onRemove }: {
  onClose: () => void;
  isInBasket: (id: string) => boolean;
  onAdd: (p: GBCProject) => void;
  onRemove: (id: string) => void;
}) {
  const [activeProgram, setActiveProgram] = useState<string | null>(null);
  const filtered = activeProgram
    ? gbcProjects.filter((p) => p.programId === activeProgram)
    : gbcProjects;

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0, zIndex: 40,
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Sheet */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 34 }}
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 41,
          background: '#111',
          borderRadius: '20px 20px 0 0',
          border: '1px solid rgba(255,255,255,0.08)',
          maxHeight: '72vh',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Handle */}
        <div style={{
          width: 36, height: 4, borderRadius: 2,
          background: 'rgba(255,255,255,0.2)',
          margin: '12px auto 0',
          flexShrink: 0,
        }} />

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 16px 0',
          flexShrink: 0,
        }}>
          <p style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: 22, fontWeight: 700, color: 'white',
            letterSpacing: '-0.01em',
          }}>
            Add to Tap In
          </p>
          <button
            onClick={onClose}
            style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', outline: 'none',
            }}
          >
            <X size={14} color="rgba(255,255,255,0.6)" strokeWidth={2} />
          </button>
        </div>

        {/* Filter chips */}
        <div style={{
          display: 'flex', gap: 8, overflowX: 'auto',
          padding: '10px 16px 0',
          scrollbarWidth: 'none', flexShrink: 0,
        }}>
          <DiscoveryChip label="All" active={activeProgram === null} onClick={() => setActiveProgram(null)} />
          {gbcPrograms.slice(0, 8).map((prog) => (
            <DiscoveryChip
              key={prog.id}
              label={prog.label}
              active={activeProgram === prog.id}
              onClick={() => setActiveProgram(activeProgram === prog.id ? null : prog.id)}
            />
          ))}
        </div>

        {/* Project list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px 24px', scrollbarWidth: 'none' }}>
          {filtered.map((project) => {
            const added = isInBasket(project.id);
            const color = programColor(project.programId);
            return (
              <motion.div
                key={project.id}
                whileTap={{ scale: 0.98 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '11px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                  cursor: 'pointer',
                }}
                onClick={() => added ? onRemove(project.id) : onAdd(project)}
              >
                {/* Color dot */}
                <div style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: color, flexShrink: 0,
                }} />

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 14, fontWeight: 600,
                    color: added ? 'rgba(255,255,255,0.4)' : 'white',
                    lineHeight: 1.2, marginBottom: 2,
                  }}>
                    {project.projectTitle}
                  </p>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 11, color: 'rgba(255,255,255,0.35)',
                  }}>
                    {programLabel(project.programId)} · Booth {project.boothNumber}
                  </p>
                </div>

                {/* Add/remove indicator */}
                <div style={{
                  width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                  background: added ? 'rgba(192,57,43,0.2)' : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${added ? 'rgba(192,57,43,0.5)' : 'rgba(255,255,255,0.12)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {added
                    ? <Check size={11} color="#c0392b" strokeWidth={2.5} />
                    : <Plus size={11} color="rgba(255,255,255,0.5)" strokeWidth={2} />
                  }
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </>
  );
}

// ─── Friends Modal ─────────────────────────────────────────────────────────────

// Unique invite link for this session
const INVITE_LINK = 'https://specuflux.app/join?mission=YES2026&ref=share';
const INVITE_MESSAGE = `Join my SpecuFlux mission at GBC YES 2026! Tap in together → ${INVITE_LINK}`;

const MOCK_CONTACTS = [
  { id: 'c1', name: 'Jordan Kim', program: 'Graphic Design' },
  { id: 'c2', name: 'Priya Nair', program: 'Interaction Design' },
  { id: 'c3', name: 'Luca Ferri', program: 'Motion Graphics' },
  { id: 'c4', name: 'Mara Santos', program: 'Industrial Design' },
  { id: 'c5', name: 'Aisha Mohammed', program: 'Photography' },
  { id: 'c6', name: 'Felix Dupont', program: 'Illustration' },
];

type FriendTab = 'contacts' | 'qr' | 'sms';

function FriendsModal({ onClose }: { onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<FriendTab>('contacts');
  const [invited, setInvited] = useState<Set<string>>(new Set());
  const [contactsPermission, setContactsPermission] = useState<'idle' | 'granted' | 'denied'>('idle');
  const [qrCopied, setQrCopied] = useState(false);

  const toggle = (id: string) =>
    setInvited((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  // Request iOS Contacts via Capacitor (gracefully falls back in browser)
  const requestContacts = async () => {
    try {
      // Capacitor contacts plugin — string split so Vite doesn't statically resolve
      const contactsMod = '@capacitor-community' + '/contacts';
      const { Contacts } = await import(/* @vite-ignore */ contactsMod).catch(() => ({ Contacts: null }));
      if (Contacts) {
        const perm = await Contacts.requestPermissions();
        if (perm.contacts === 'granted') {
          setContactsPermission('granted');
        } else {
          setContactsPermission('denied');
        }
      } else {
        // Browser dev fallback — pretend granted
        setContactsPermission('granted');
      }
    } catch {
      setContactsPermission('granted'); // fallback for browser preview
    }
  };

  // SMS deep link
  const sendSMS = () => {
    window.location.href = `sms:?&body=${encodeURIComponent(INVITE_MESSAGE)}`;
  };


  const TABS: { id: FriendTab; label: string; icon: React.ReactNode }[] = [
    { id: 'contacts', label: 'Contacts', icon: <Users size={13} strokeWidth={2} /> },
    { id: 'qr', label: 'QR Code', icon: <QrCode size={13} strokeWidth={2} /> },
    { id: 'sms', label: 'SMS', icon: <MessageSquare size={13} strokeWidth={2} /> },
  ];

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0, zIndex: 50,
          background: 'rgba(0,0,0,0.65)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      />

      {/* Modal — slides from top */}
      <motion.div
        initial={{ y: '-100%' }}
        animate={{ y: 0 }}
        exit={{ y: '-100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 32 }}
        style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          height: '75%', zIndex: 51,
          background: '#111',
          borderRadius: '0 0 24px 24px',
          border: '1px solid rgba(255,255,255,0.08)', borderTop: 'none',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
        }}
      >
        {/* Header area: 50px top, 16px sides */}
        <div style={{
          paddingTop: 'max(env(safe-area-inset-top, 0px), 50px)',
          paddingLeft: 16, paddingRight: 16,
          flexShrink: 0,
        }}>
          <div style={{
            display: 'flex', alignItems: 'flex-start',
            justifyContent: 'space-between', marginBottom: 18,
          }}>
            <div>
              <p style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: 28, fontWeight: 700, color: 'white',
                letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: 4,
              }}>Add to Mission</p>
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 12, color: 'rgba(255,255,255,0.38)',
              }}>Invite friends to explore the YES Show together</p>
            </div>
            <button onClick={onClose} style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', outline: 'none', marginTop: 4,
            }}>
              <X size={14} color="rgba(255,255,255,0.6)" strokeWidth={2} />
            </button>
          </div>

          {/* Tab row */}
          <div style={{
            display: 'flex', gap: 6,
            background: 'rgba(255,255,255,0.04)',
            borderRadius: 12, padding: 4,
            marginBottom: 4,
          }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: 3,
                  padding: '7px 4px',
                  borderRadius: 9, border: 'none', cursor: 'pointer', outline: 'none',
                  background: activeTab === tab.id ? 'rgba(255,255,255,0.11)' : 'transparent',
                  color: activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.38)',
                  transition: 'all 0.14s',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                {tab.icon}
                <span style={{
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 10, fontWeight: activeTab === tab.id ? 700 : 400,
                }}>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
          <AnimatePresence mode="wait">

            {/* ── CONTACTS TAB ── */}
            {activeTab === 'contacts' && (
              <motion.div key="contacts"
                initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.15 }}
                style={{ padding: '8px 16px 24px' }}
              >
                {contactsPermission === 'idle' && (
                  <div style={{ textAlign: 'center', padding: '28px 0' }}>
                    <div style={{
                      width: 56, height: 56, borderRadius: '50%', margin: '0 auto 14px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Users size={24} color="rgba(255,255,255,0.4)" strokeWidth={1.5} />
                    </div>
                    <p style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 15, fontWeight: 600, color: 'white', marginBottom: 6,
                    }}>Access your contacts</p>
                    <p style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 12, color: 'rgba(255,255,255,0.38)',
                      lineHeight: 1.55, marginBottom: 20, padding: '0 12px',
                    }}>SpecuFlux will show which of your contacts are at the show so you can invite them to your mission.</p>
                    <motion.button
                      onClick={requestContacts}
                      whileTap={{ scale: 0.95 }}
                      style={{
                        padding: '12px 28px', borderRadius: 999, border: 'none',
                        background: '#c0392b', color: 'white', cursor: 'pointer', outline: 'none',
                        fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, fontWeight: 700,
                      }}
                    >Allow Access</motion.button>
                  </div>
                )}

                {contactsPermission === 'denied' && (
                  <div style={{ textAlign: 'center', padding: '28px 16px' }}>
                    <p style={{
                      fontFamily: 'Rethink Sans, sans-serif',
                      fontSize: 13, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6,
                    }}>Contacts access was denied. Enable it in <strong style={{ color: 'white' }}>Settings → SpecuFlux → Contacts</strong>.</p>
                  </div>
                )}

                {contactsPermission === 'granted' && (
                  <>{MOCK_CONTACTS.map((c, i) => {
                    const isInvited = invited.has(c.id);
                    const hue = c.id.charCodeAt(1) * 22;
                    return (
                      <motion.div key={c.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04, type: 'spring', stiffness: 340, damping: 30 }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12,
                          padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        <div style={{
                          width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
                          background: `hsl(${hue}deg 38% 32%)`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, fontWeight: 700, color: 'white',
                        }}>{c.name.split(' ').map((n) => n[0]).join('')}</div>
                        <div style={{ flex: 1 }}>
                          <p style={{
                            fontFamily: 'Rethink Sans, sans-serif',
                            fontSize: 14, fontWeight: 600, color: 'white', lineHeight: 1.2,
                          }}>{c.name}</p>
                          <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>{c.program}</p>
                        </div>
                        <motion.button
                          onClick={() => toggle(c.id)}
                          whileTap={{ scale: 0.9 }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 4,
                            paddingLeft: 11, paddingRight: 11, paddingTop: 7, paddingBottom: 7,
                            borderRadius: 999, cursor: 'pointer', outline: 'none',
                            background: isInvited ? 'rgba(192,57,43,0.16)' : 'rgba(255,255,255,0.06)',
                            border: `1px solid ${isInvited ? 'rgba(192,57,43,0.45)' : 'rgba(255,255,255,0.12)'}`,
                            WebkitTapHighlightColor: 'transparent',
                          }}
                        >
                          {isInvited
                            ? <Check size={11} color="#c0392b" strokeWidth={2.5} />
                            : <UserPlus size={11} color="rgba(255,255,255,0.5)" strokeWidth={2} />
                          }
                          <span style={{
                            fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, fontWeight: 700,
                            color: isInvited ? '#c0392b' : 'rgba(255,255,255,0.5)',
                          }}>{isInvited ? 'Invited' : 'Invite'}</span>
                        </motion.button>
                      </motion.div>
                    );
                  })}</>
                )}
              </motion.div>
            )}

            {/* ── QR CODE TAB ── */}
            {activeTab === 'qr' && (
              <motion.div key="qr"
                initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.15 }}
                style={{
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', padding: '28px 16px 24px', gap: 16,
                }}
              >
                <p style={{
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 13, color: 'rgba(255,255,255,0.5)', textAlign: 'center', lineHeight: 1.55,
                }}>Show this to a friend — they scan it to join your mission instantly.</p>

                {/* QR code via qrserver.com API — no package needed */}
                <div style={{
                  background: 'white', borderRadius: 16, padding: 14,
                  boxShadow: '0 0 0 1px rgba(255,255,255,0.1)',
                }}>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&qzone=1&data=${encodeURIComponent(INVITE_LINK)}`}
                    alt="Invite QR Code"
                    width={190}
                    height={190}
                    style={{ display: 'block', borderRadius: 8 }}
                  />
                </div>

                <div style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  borderRadius: 10, padding: '10px 14px',
                  width: '100%',
                }}>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 11, color: 'rgba(255,255,255,0.35)',
                    wordBreak: 'break-all', textAlign: 'center',
                  }}>{INVITE_LINK}</p>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { navigator.clipboard.writeText(INVITE_LINK); setQrCopied(true); setTimeout(() => setQrCopied(false), 2000); }}
                  style={{
                    width: '100%', padding: '13px 0', borderRadius: 999, border: 'none',
                    background: 'rgba(255,255,255,0.09)',
                    fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, fontWeight: 700,
                    color: 'white', cursor: 'pointer', outline: 'none',
                  }}
                >
                  {qrCopied ? 'Link copied!' : 'Copy link'}
                </motion.button>
              </motion.div>
            )}

            {/* ── SMS TAB ── */}
            {activeTab === 'sms' && (
              <motion.div key="sms"
                initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.15 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '28px 16px 24px', gap: 16 }}
              >
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: 'rgba(34,197,94,0.12)',
                  border: '1px solid rgba(34,197,94,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <MessageSquare size={28} color="#22c55e" strokeWidth={1.5} />
                </div>

                <div style={{ textAlign: 'center' }}>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 15, fontWeight: 600, color: 'white', marginBottom: 6,
                  }}>Invite via iMessage</p>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6,
                  }}>
                    Opens your Messages app with a pre-filled invite to this mission.
                  </p>
                </div>

                <div style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12, padding: '12px 16px', width: '100%',
                }}>
                  <p style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, fontStyle: 'italic',
                  }}>&#34;{INVITE_MESSAGE}&#34;</p>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={sendSMS}
                  style={{
                    width: '100%', padding: '14px 0', borderRadius: 999, border: 'none',
                    background: '#22c55e', color: 'white', cursor: 'pointer', outline: 'none',
                    fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, fontWeight: 700,
                  }}
                >Open Messages</motion.button>
              </motion.div>
            )}


          </AnimatePresence>
        </div>

        {/* Confirm CTA — only on contacts tab when someone's selected */}
        <AnimatePresence>
          {activeTab === 'contacts' && contactsPermission === 'granted' && invited.size > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              style={{ padding: '12px 16px', flexShrink: 0, borderTop: '1px solid rgba(255,255,255,0.08)' }}
            >
              <button
                onClick={onClose}
                style={{
                  width: '100%', padding: '14px 0', borderRadius: 999, border: 'none',
                  background: '#c0392b', cursor: 'pointer', outline: 'none',
                  fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, fontWeight: 700, color: 'white',
                }}
              >
                Add {invited.size} {invited.size === 1 ? 'friend' : 'friends'} to mission
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
// ─── Root export ───────────────────────────────────────────────────────────────

export function Home() {
  const { tappedIn, setTappedIn } = useApp();

  const enterTapIn = useCallback(() => setTappedIn(true), [setTappedIn]);
  const exitTapIn = useCallback(() => setTappedIn(false), [setTappedIn]);

  return (
    <AnimatePresence mode="wait">
      {tappedIn ? (
        <motion.div
          key="tapped-in"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <TappedInView onExit={exitTapIn} />
        </motion.div>
      ) : (
        <motion.div
          key="discovery"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <DiscoveryView onTapIn={enterTapIn} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}