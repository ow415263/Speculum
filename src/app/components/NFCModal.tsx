import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Wifi, Check, Eye, EyeOff, Instagram, Mail, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

type NFCStage = 'scanning' | 'found' | 'share-options' | 'sent' | 'received';

interface ShareField {
  id: string;
  label: string;
  value: string;
  icon: React.ReactNode;
  enabled: boolean;
}

const MOCK_CONTACT = {
  name: 'Alex Rivera',
  avatar: 'https://images.unsplash.com/photo-1759346562312-ceb69f73cb7d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200',
};

export function NFCModal() {
  const { nfcModalOpen, setNfcModalOpen } = useApp();
  const [stage, setStage] = useState<NFCStage>('scanning');
  const [shareFields, setShareFields] = useState<ShareField[]>([
    { id: 'email', label: 'Email', value: 'marlin@specuflux.io', icon: <Mail size={15} />, enabled: true },
    { id: 'phone', label: 'Phone', value: '+1 (213) 555-0192', icon: <Phone size={15} />, enabled: false },
    { id: 'instagram', label: 'Instagram', value: '@marlinmichelle', icon: <Instagram size={15} />, enabled: true },
    { id: 'tiktok', label: 'TikTok', value: '@marlinmichelle', icon: <span style={{ fontSize: 13, fontWeight: 700 }}>TK</span>, enabled: false },
  ]);

  useEffect(() => {
    if (!nfcModalOpen) {
      setTimeout(() => setStage('scanning'), 500);
      return;
    }

    // Simulate NFC scanning
    const t1 = setTimeout(() => setStage('found'), 2000);
    const t2 = setTimeout(() => setStage('share-options'), 2600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [nfcModalOpen]);

  const toggleField = (id: string) => {
    setShareFields((prev) => prev.map((f) => f.id === id ? { ...f, enabled: !f.enabled } : f));
    try { navigator.vibrate?.(8); } catch (_) {}
  };

  const handleSend = () => {
    setStage('sent');
    try { navigator.vibrate?.([20, 10, 20]); } catch (_) {}
    setTimeout(() => setNfcModalOpen(false), 2500);
  };

  return (
    <AnimatePresence>
      {nfcModalOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center p-4 pb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full rounded-3xl overflow-hidden"
              style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.08)', maxWidth: 420 }}
              initial={{ y: 80, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 80, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-5 pb-4">
                <div>
                  <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 20, color: 'white', fontWeight: 700 }}>
                    {stage === 'scanning' ? 'Tap In' : stage === 'sent' ? 'Sent!' : 'Share Contact'}
                  </h2>
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                    {stage === 'scanning' ? 'Hold phones together' : stage === 'sent' ? "They'll get a notification" : `with ${MOCK_CONTACT.name}`}
                  </p>
                </div>
                <motion.button
                  onClick={() => setNfcModalOpen(false)}
                  className="p-2 rounded-full cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.06)' }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X size={16} color="#9ca3af" />
                </motion.button>
              </div>

              {/* Scanning animation */}
              <AnimatePresence mode="wait">
                {stage === 'scanning' && (
                  <motion.div
                    key="scanning"
                    className="flex flex-col items-center py-10 gap-4"
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      {[1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          className="absolute rounded-full"
                          style={{ border: '1.5px solid rgba(255,91,91,0.5)', inset: 0 }}
                          animate={{ scale: [1, 2.5], opacity: [0.8, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }}
                        />
                      ))}
                      <div
                        className="relative w-16 h-16 rounded-full flex items-center justify-center"
                        style={{ background: 'rgba(255,91,91,0.15)', border: '2px solid rgba(255,91,91,0.5)' }}
                      >
                        <Wifi size={28} color="#ff5b5b" strokeWidth={1.5} />
                      </div>
                    </div>
                    <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: '#6b7280' }}>
                      Looking for nearby users...
                    </p>
                  </motion.div>
                )}

                {stage === 'found' && (
                  <motion.div
                    key="found"
                    className="flex flex-col items-center py-8 gap-3"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  >
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 0.5 }}
                      className="w-16 h-16 rounded-full overflow-hidden border-2"
                      style={{ borderColor: '#ff5b5b' }}
                    >
                      <img src={MOCK_CONTACT.avatar} alt="" className="w-full h-full object-cover" />
                    </motion.div>
                    <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 16, color: 'white', fontWeight: 700 }}>
                      Found {MOCK_CONTACT.name}!
                    </p>
                  </motion.div>
                )}

                {(stage === 'share-options') && (
                  <motion.div
                    key="options"
                    className="px-5 pb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ staggerChildren: 0.08 }}
                  >
                    {/* Contact preview */}
                    <div
                      className="flex items-center gap-3 p-3 rounded-xl mb-4"
                      style={{ background: 'rgba(255,255,255,0.04)' }}
                    >
                      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                        <img src={MOCK_CONTACT.avatar} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'white', fontWeight: 700 }}>
                          {MOCK_CONTACT.name}
                        </p>
                        <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#6b7280' }}>
                          Select what to share
                        </p>
                      </div>
                    </div>

                    {/* Share toggles */}
                    <div className="flex flex-col gap-2 mb-5">
                      {shareFields.map((field) => (
                        <motion.div
                          key={field.id}
                          onClick={() => toggleField(field.id)}
                          className="flex items-center gap-3 p-3.5 rounded-xl cursor-pointer"
                          style={{
                            background: field.enabled ? 'rgba(255,91,91,0.08)' : 'rgba(255,255,255,0.03)',
                            border: `1px solid ${field.enabled ? 'rgba(255,91,91,0.3)' : 'rgba(255,255,255,0.06)'}`,
                          }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div style={{ color: field.enabled ? '#ff5b5b' : '#4b5563' }}>
                            {field.icon}
                          </div>
                          <div className="flex-1">
                            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: field.enabled ? 'white' : '#6b7280', fontWeight: 600 }}>
                              {field.label}
                            </p>
                            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280' }}>
                              {field.value}
                            </p>
                          </div>
                          {field.enabled
                            ? <Eye size={14} color="#ff5b5b" />
                            : <EyeOff size={14} color="#4b5563" />
                          }
                        </motion.div>
                      ))}
                    </div>

                    <motion.button
                      onClick={handleSend}
                      className="w-full py-4 rounded-2xl cursor-pointer"
                      style={{ background: 'linear-gradient(135deg, #ff5b5b, #ff3333)' }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, fontWeight: 700, color: 'white' }}>
                        Send Contact Card →
                      </span>
                    </motion.button>

                    <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#4b5563', textAlign: 'center', marginTop: 12 }}>
                      They can accept or deny this request
                    </p>
                  </motion.div>
                )}

                {stage === 'sent' && (
                  <motion.div
                    key="sent"
                    className="flex flex-col items-center py-10 gap-4"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <motion.div
                      className="w-16 h-16 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(0,255,136,0.15)', border: '2px solid rgba(0,255,136,0.4)' }}
                      animate={{ scale: [0.8, 1.1, 1] }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <Check size={28} color="#00ff88" strokeWidth={2.5} />
                    </motion.div>
                    <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, color: '#00ff88', fontWeight: 700 }}>
                      Contact card sent!
                    </p>
                    <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: '#6b7280' }}>
                      {MOCK_CONTACT.name} will get your info shortly
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
