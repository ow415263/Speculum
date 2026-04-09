/**
 * InteractiveMap — full-bleed MapLibre GL dark map (WebGL-accelerated)
 *
 * Uses MapLibre GL JS imperatively via useEffect to avoid any React context issues.
 * WebGL canvas rendering = buttery 60fps pan/zoom, zero DOM-tile lag.
 *
 * Tile style : OpenFreeMap "dark" — completely free, no API key
 * Markers    : native MapLibre HTML Marker API (DOM elements, no z-index fights)
 * Features   : drag-pan · pinch/scroll zoom · friend avatars · white-ring events · pulsing user dot
 */

import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { motion } from 'motion/react';
import { Plus, Minus, Locate } from 'lucide-react';

// ─── Map data ─────────────────────────────────────────────────────────────────
// MapLibre GL uses [longitude, latitude] order

const USER: [number, number] = [-0.0875, 51.5054]; // London Bridge [lng, lat]

const FRIENDS = [
  { name: 'Jordan', lng: -0.0794, lat: 51.5083, avatar: 'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80' },
  { name: 'Sam',    lng: -0.0980, lat: 51.4993, avatar: 'https://images.unsplash.com/photo-1641903806973-17eaf2d2634f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80' },
  { name: 'Alex',   lng: -0.0748, lat: 51.5121, avatar: 'https://images.unsplash.com/photo-1696136543834-8e0e90cea1ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80' },
  { name: 'Priya',  lng: -0.1072, lat: 51.5225, avatar: 'https://images.unsplash.com/photo-1596649300028-340ad0ec6146?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80' },
];

// [lng, lat] pairs for event ring markers
const EVENT_RINGS: [number, number][] = [
  [-0.0800, 51.5080], [-0.1007, 51.4995], [-0.1018, 51.5108],
  [-0.1195, 51.5033], [-0.0740, 51.5074], [-0.0762, 51.5175],
  [-0.1550, 51.4920], [-0.1085, 51.5226], [-0.1437, 51.5145],
  [-0.0858, 51.4898], [-0.0865, 51.5290], [-0.0860, 51.5052],
  [-0.1005, 51.5062], [-0.0922, 51.5155], [-0.1240, 51.5010],
  [-0.1300, 51.5200], [-0.1260, 51.4940], [-0.1050, 51.5310],
  [-0.0765, 51.5065], [-0.0956, 51.4873],
];

// ─── Component ────────────────────────────────────────────────────────────────

export function InteractiveMap({ hideControls = false }: { hideControls?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container:         containerRef.current,
      // OpenFreeMap dark style — free, no API key, MapLibre GL native format
      style:             'https://tiles.openfreemap.org/styles/dark',
      center:            USER,
      zoom:              14,
      minZoom:           10,
      maxZoom:           19,
      attributionControl: false,
      // Smooth momentum pan like native maps
      dragPan: {
        linearity:        0.25,
        maxSpeed:         1400,
        deceleration:     2500,
        moveThreshold:    2,
      } as Parameters<typeof map.dragPan.enable>[0],
    });

    mapRef.current = map;

    // Force canvas to fill container after style loads
    map.on('load', () => {
      map.resize();
    });

    // Also resize on window resize
    const onResize = () => map.resize();
    window.addEventListener('resize', onResize);

    // ── Event ring markers (added immediately — HTML markers don't need style load) ──
    EVENT_RINGS.forEach(([lng, lat]) => {
      const el = document.createElement('div');
      el.className = 'sf-event-ring';
      new maplibregl.Marker({ element: el })
        .setLngLat([lng, lat])
        .addTo(map);
    });

    // ── Friend avatar markers ───────────────────────────────────────────────
    FRIENDS.forEach(f => {
      const el = document.createElement('div');
      el.innerHTML = `
        <div class="sf-friend-marker">
          <img class="sf-friend-avatar" src="${f.avatar}" alt="${f.name}" />
          <div class="sf-friend-label">${f.name}</div>
        </div>`;
      new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([f.lng, f.lat])
        .addTo(map);
    });

    // ── Pulsing user location dot ───────────────────────────────────────────
    if (!hideControls) {
      const userEl = document.createElement('div');
      userEl.innerHTML = `
        <div class="sf-user-marker">
          <div class="sf-user-pulse"></div>
          <div class="sf-user-dot"></div>
        </div>`;
      new maplibregl.Marker({ element: userEl, anchor: 'center' })
        .setLngLat(USER)
        .addTo(map);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // ── Zoom / re-centre helpers ────────────────────────────────────────────────
  const zoomIn   = () => mapRef.current?.zoomIn({ duration: 220 });
  const zoomOut  = () => mapRef.current?.zoomOut({ duration: 220 });
  const recenter = () =>
    mapRef.current?.flyTo({ center: USER, zoom: 14, duration: 1100, essential: true });

  const btnStyle: React.CSSProperties = {
    width: 32, height: 32, borderRadius: '50%',
    background: 'rgba(0,0,0,0.62)',
    border: '1px solid rgba(255,255,255,0.14)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', outline: 'none',
    WebkitTapHighlightColor: 'transparent',
    boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
  };

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {/* MapLibre GL mounts here — WebGL canvas fills the div */}
      <div
        ref={containerRef}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />

      {/* Custom zoom / re-centre controls */}
      {!hideControls && (
        <div style={{
          position: 'absolute',
          left: 12, bottom: 8,
          zIndex: 10,
          display: 'flex', flexDirection: 'column', gap: 6,
          pointerEvents: 'auto',
        }}>
          <motion.button onClick={zoomIn}   whileTap={{ scale: 0.88 }} style={btnStyle}>
            <Plus  size={16} color="rgba(255,255,255,0.85)" strokeWidth={2} />
          </motion.button>
          <motion.button onClick={zoomOut}  whileTap={{ scale: 0.88 }} style={btnStyle}>
            <Minus size={16} color="rgba(255,255,255,0.85)" strokeWidth={2} />
          </motion.button>
          <motion.button onClick={recenter} whileTap={{ scale: 0.88 }} style={btnStyle}>
            <Locate size={15} color="rgba(255,255,255,0.85)" strokeWidth={2} />
          </motion.button>
        </div>
      )}
    </div>
  );
}