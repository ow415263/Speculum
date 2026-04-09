import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wifi, Search, UserPlus, Check, X, Instagram, Mail, Phone, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PROFILE_IMG = 'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200';

const MOCK_REQUESTS = [
  {
    id: 'r1',
    name: 'Jordan Park',
    mutual: 3,
    avatar: 'https://images.unsplash.com/photo-1641903806973-17eaf2d2634f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200',
    fields: [
      { label: 'Instagram', value: '@jordanpark', icon: 'ig' },
      { label: 'Email', value: 'jordan@...' },
    ],
  },
  {
    id: 'r2',
    name: 'Sam Torres',
    mutual: 7,
    avatar: 'https://images.unsplash.com/photo-1758274535230-3641d0632878?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200',
    fields: [
      { label: 'Email', value: 'sam@...' },
    ],
  },
];

const MOCK_FRIENDS = [
  { id: 'f1', name: 'Maya K.', status: 'At Jazz After Dark', avatar: 'https://images.unsplash.com/photo-1770698693897-ee89c1f7aea2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200', emoji: '🎵' },
  { id: 'f2', name: 'Devon L.', status: 'Open Mic Night', avatar: 'https://images.unsplash.com/photo-1696136543834-8e0e90cea1ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200', emoji: '😂' },
  { id: 'f3', name: 'Ren M.', status: 'Night Market', avatar: 'https://images.unsplash.com/photo-1550218585-5a4e6bc59ebb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200', emoji: '🍜' },
  { id: 'f4', name: 'Charlie B.', status: 'Home', avatar: 'https://images.unsplash.com/photo-1762158008280-3dcb1d1cbd99?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200', emoji: '🏠' },
];

export function Friends() {
  const { setNfcModalOpen } = useApp();
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [searchFocused, setSearchFocused] = useState(false);

  const acceptRequest = (id: string) => {
    setRequests(prev => prev.filter(r => r.id !== id));
    try { navigator.vibrate?.([15, 8, 20]); } catch (_) {}
  };

  const denyRequest = (id: string) => {
    setRequests(prev => prev.filter(r => r.id !== id));
    try { navigator.vibrate?.(8); } catch (_) {}
  };

  return (
    <div className="flex flex-col h-full bg-black overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-3 pb-4">
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: 'white', fontWeight: 700 }}>
              Friends
            </h1>
            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#4b5563', marginTop: 2 }}>
              {MOCK_FRIENDS.length} connected
            </p>
          </div>

          {/* NFC Tap In button */}
          <motion.button
            onClick={() => setNfcModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full cursor-pointer"
            style={{
              background: 'rgba(255,91,91,0.15)',
              border: '1px solid rgba(255,91,91,0.4)',
            }}
            whileTap={{ scale: 0.93 }}
            animate={{ boxShadow: ['0 0 0 0 rgba(255,91,91,0)', '0 0 12px 4px rgba(255,91,91,0.2)', '0 0 0 0 rgba(255,91,91,0)'] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            <Wifi size={14} color="#ff5b5b" strokeWidth={2} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, fontWeight: 700, color: '#ff5b5b' }}>
              NFC Tap
            </span>
          </motion.button>
        </div>

        {/* Search */}
        <div className="px-4 mb-4">
          <div
            className="flex items-center gap-2 px-3 py-2.5 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${searchFocused ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)'}` }}
          >
            <Search size={14} color="#6b7280" strokeWidth={2} />
            <input
              type="text"
              placeholder="Search friends..."
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              style={{
                background: 'none',
                border: 'none',
                outline: 'none',
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 14,
                color: 'white',
                flex: 1,
              }}
            />
          </div>
        </div>

        {/* Pending requests */}
        <AnimatePresence>
          {requests.length > 0 && (
            <motion.div className="px-4 mb-5">
              <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280', marginBottom: 10, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Contact Requests ({requests.length})
              </p>
              <div className="flex flex-col gap-3">
                {requests.map((req) => (
                  <motion.div
                    key={req.id}
                    layout
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 60, scale: 0.95 }}
                    className="p-4 rounded-2xl"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0" style={{ border: '1.5px solid rgba(255,91,91,0.4)' }}>
                        <img src={req.avatar} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'white', fontWeight: 700 }}>
                          {req.name}
                        </p>
                        <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280' }}>
                          {req.mutual} mutual connections · via NFC Tap
                        </p>
                      </div>
                    </div>

                    {/* Shared fields */}
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {req.fields.map((f) => (
                        <div
                          key={f.label}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                          style={{ background: 'rgba(255,91,91,0.08)', border: '1px solid rgba(255,91,91,0.2)' }}
                        >
                          {f.icon === 'ig' ? <Instagram size={11} color="#ff5b5b" /> : <Mail size={11} color="#ff5b5b" />}
                          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#ff5b5b' }}>
                            {f.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Accept / Deny */}
                    <div className="flex gap-2">
                      <motion.button
                        onClick={() => acceptRequest(req.id)}
                        className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                        style={{ background: 'rgba(0,255,136,0.12)', border: '1px solid rgba(0,255,136,0.3)' }}
                        whileTap={{ scale: 0.96 }}
                      >
                        <Check size={14} color="#00ff88" strokeWidth={2.5} />
                        <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: '#00ff88', fontWeight: 700 }}>
                          Accept
                        </span>
                      </motion.button>
                      <motion.button
                        onClick={() => denyRequest(req.id)}
                        className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                        whileTap={{ scale: 0.96 }}
                      >
                        <X size={14} color="#6b7280" strokeWidth={2} />
                        <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: '#6b7280', fontWeight: 600 }}>
                          Decline
                        </span>
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Friends list */}
        <div className="px-4 pb-6">
          <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280', marginBottom: 10, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Your Connections
          </p>
          <div className="flex flex-col gap-2">
            {MOCK_FRIENDS.map((friend, i) => (
              <motion.div
                key={friend.id}
                className="flex items-center gap-3 p-3 rounded-2xl cursor-pointer"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="relative">
                  <div className="w-11 h-11 rounded-full overflow-hidden">
                    <img src={friend.avatar} alt={friend.name} className="w-full h-full object-cover" />
                  </div>
                  <div
                    className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ background: '#000', border: '1px solid rgba(255,255,255,0.1)', fontSize: 9 }}
                  >
                    {friend.emoji}
                  </div>
                </div>
                <div className="flex-1">
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'white', fontWeight: 700 }}>
                    {friend.name}
                  </p>
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280' }}>
                    {friend.status}
                  </p>
                </div>
                <ChevronRight size={14} color="#4b5563" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Add friends CTA */}
        <div className="px-4 pb-6">
          <motion.button
            onClick={() => setNfcModalOpen(true)}
            className="w-full py-4 rounded-2xl flex items-center justify-center gap-2.5 cursor-pointer"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1.5px dashed rgba(255,255,255,0.1)',
            }}
            whileTap={{ scale: 0.97 }}
          >
            <UserPlus size={16} color="#6b7280" strokeWidth={1.5} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: '#6b7280' }}>
              Add Friend via NFC Tap
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
