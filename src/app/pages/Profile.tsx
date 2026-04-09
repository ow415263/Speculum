import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, ChevronRight, Zap, MapPin, Users as UsersIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PROFILE_IMG = 'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400';

const TABS = ['Footage', 'Past Experiences', 'Movement'];

const GRID_ITEMS = [
  { h: 130, span: 2, img: 'https://images.unsplash.com/photo-1641903806973-17eaf2d2634f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400', label: 'Open Mic Night' },
  { h: 130, span: 1, img: 'https://images.unsplash.com/photo-1696136543834-8e0e90cea1ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400', label: 'Underground Rave' },
  { h: 110, span: 1, img: 'https://images.unsplash.com/photo-1596649300028-340ad0ec6146?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400', label: 'LACMA Night' },
  { h: 110, span: 1, img: 'https://images.unsplash.com/photo-1617354839314-9476d4ca8a3d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400', label: 'Rooftop Sessions' },
  { h: 110, span: 1, img: 'https://images.unsplash.com/photo-1550218585-5a4e6bc59ebb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400', label: 'Club Tonic' },
  { h: 120, span: 1, img: 'https://images.unsplash.com/photo-1771980589836-a18bec351059?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400', label: 'Night Market' },
  { h: 120, span: 2, img: 'https://images.unsplash.com/photo-1762430815620-fcca603c240c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400', label: 'LA Fashion Week' },
];

function HexagonAvatar({ src }: { src: string }) {
  return (
    <div className="relative" style={{ width: 88, height: 88 }}>
      <svg
        viewBox="0 0 88 88"
        className="absolute inset-0"
        style={{ width: 88, height: 88 }}
      >
        <defs>
          <clipPath id="hex-clip">
            <polygon points="44,2 84,24 84,64 44,86 4,64 4,24" />
          </clipPath>
        </defs>
        <image
          href={src}
          x="0" y="0" width="88" height="88"
          clipPath="url(#hex-clip)"
          preserveAspectRatio="xMidYMid slice"
        />
        <polygon
          points="44,2 84,24 84,64 44,86 4,64 4,24"
          fill="none"
          stroke="rgba(255,200,200,0.4)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

export function Profile() {
  const { setNfcModalOpen } = useApp();
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="flex flex-col h-full bg-black overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <motion.button
            onClick={() => setNfcModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer"
            style={{ background: '#232323', border: '1px solid rgba(255,255,255,0.1)' }}
            whileTap={{ scale: 0.95 }}
          >
            <MapPin size={12} color="white" strokeWidth={2} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: 'white' }}>
              Tap In
            </span>
          </motion.button>
          <motion.button
            className="p-2 rounded-full cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.06)' }}
            whileTap={{ scale: 0.92 }}
          >
            <Settings size={16} color="#6b7280" strokeWidth={2} />
          </motion.button>
        </div>

        {/* Profile header */}
        <div className="relative px-4 pt-4 pb-6">
          <div className="flex items-start gap-4">
            <HexagonAvatar src={PROFILE_IMG} />
            <div className="flex-1 pt-1">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="px-2.5 py-1 rounded-xl"
                  style={{ background: '#020202', border: '1px solid #ffcece', fontFamily: 'Rethink Sans, sans-serif', fontSize: 10, color: '#e4e4e4', fontWeight: 600 }}
                >
                  Marlin Michelle ●
                </span>
              </div>
              <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: '#b3b3b3', lineHeight: 1.5, marginTop: 6 }}>
                Borem ipsum dolor sit amet, consectetur adipiscing elit.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-3 mt-5">
            {[
              { value: '280', label: 'Points', icon: <Zap size={14} color="#ffe5e5" /> },
              { value: '45', label: 'Connections', icon: <UsersIcon size={14} color="#ffe5e5" /> },
              { value: '3', label: "Tap In's", icon: <MapPin size={14} color="#ffe5e5" /> },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex-1 flex flex-col items-center py-3 rounded-2xl"
                style={{ background: '#000', border: '1px solid #393939', boxShadow: 'inset 1px 4px 9.7px rgba(255,255,255,0.06)' }}
              >
                <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#ffe5e5', fontWeight: 500 }}>
                  {stat.value}
                </span>
                <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#adadad', marginTop: 2 }}>
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Gradient separator */}
        <div className="h-px mx-4 mb-4" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)' }} />

        {/* Tabs */}
        <div className="flex px-4 gap-5 mb-4">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className="relative pb-2 cursor-pointer"
              style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 13,
                fontWeight: activeTab === i ? 800 : 400,
                color: activeTab === i ? 'white' : '#6b7280',
                background: 'none',
                border: 'none',
                padding: '0 0 8px 0',
              }}
            >
              {tab}
              {activeTab === i && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                  style={{ background: 'white', textDecoration: 'wavy underline' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Grid content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="px-4 pb-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 0 && (
              <div className="grid grid-cols-3 gap-2">
                {GRID_ITEMS.map((item, i) => (
                  <motion.div
                    key={i}
                    className="relative rounded-2xl overflow-hidden cursor-pointer"
                    style={{
                      height: item.h,
                      gridColumn: item.span > 1 ? `span ${item.span}` : undefined,
                    }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <img src={item.img} alt={item.label} className="w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, transparent 50%)' }} />
                    <div className="absolute bottom-2 left-2 right-2">
                      <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 10, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
                        {item.label}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === 1 && (
              <div className="flex flex-col gap-3">
                {['Open Mic Night', 'LA Fashion Week', 'Night Market', 'Jazz After Dark'].map((exp, i) => (
                  <motion.div
                    key={exp}
                    className="flex items-center gap-3 p-3 rounded-2xl cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="rounded-xl overflow-hidden flex-shrink-0" style={{ width: 48, height: 48 }}>
                      <img src={GRID_ITEMS[i]?.img ?? GRID_ITEMS[0].img} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: 'white', fontWeight: 700 }}>{exp}</p>
                      <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280' }}>
                        {['Mar 15', 'Mar 8', 'Feb 28', 'Feb 20'][i]}
                      </p>
                    </div>
                    <ChevronRight size={14} color="#4b5563" />
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === 2 && (
              <div className="flex flex-col items-center py-12 gap-3">
                <span style={{ fontSize: 48 }}>📍</span>
                <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: '#4b5563', textAlign: 'center' }}>
                  Your movement map will appear here after Tap In events
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
