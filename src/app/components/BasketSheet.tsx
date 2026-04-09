import { motion, AnimatePresence } from 'motion/react';
import { X, Navigation, Share2, CheckCircle, Circle, Trash2, MapPin, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCategoryById } from '../data/mock';

export function BasketSheet() {
  const { basket, basketOpen, setBasketOpen, toggleBasketCheck, removeFromBasket } = useApp();

  const allChecked = basket.length > 0 && basket.every((i) => i.checked);
  const checkedCount = basket.filter((i) => i.checked).length;

  const handleShare = () => {
    const text = basket.map((i) => `• ${i.event.title} @ ${i.event.venue} — ${i.event.date} ${i.event.time}`).join('\n');
    if (navigator.share) {
      navigator.share({ title: 'My Specuflux Plan', text: `Here's my plan:\n\n${text}` }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text);
    }
  };

  return (
    <AnimatePresence>
      {basketOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onTap={() => setBasketOpen(false)}
          />

          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50"
            style={{
              borderRadius: '24px 24px 0 0',
              background: '#0d0d0d',
              maxHeight: '85vh',
              overflow: 'hidden',
            }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 35 }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div>
                <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: 'white', fontWeight: 700 }}>
                  Tonight's Plan
                </h2>
                <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                  {basket.length} event{basket.length !== 1 ? 's' : ''} · {checkedCount} done
                </p>
              </div>
              <div className="flex items-center gap-2">
                <motion.button
                  onClick={handleShare}
                  className="p-2.5 rounded-full cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Share2 size={16} color="white" strokeWidth={2} />
                </motion.button>
                <motion.button
                  onClick={() => setBasketOpen(false)}
                  className="p-2.5 rounded-full cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                  whileTap={{ scale: 0.92 }}
                >
                  <X size={16} color="white" strokeWidth={2} />
                </motion.button>
              </div>
            </div>

            {/* Progress bar */}
            {basket.length > 0 && (
              <div className="px-5 py-3">
                <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, #00ff88, #00cc66)' }}
                    animate={{ width: `${(checkedCount / basket.length) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 200 }}
                  />
                </div>
              </div>
            )}

            {/* Event list */}
            <div className="overflow-y-auto px-4 pb-6" style={{ maxHeight: 'calc(85vh - 180px)' }}>
              {basket.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <span style={{ fontSize: 48 }}>🗺️</span>
                  <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, color: '#6b7280', textAlign: 'center' }}>
                    Your plan is empty.{'\n'}Swipe right on events to add them.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3 mt-1">
                  <AnimatePresence>
                    {basket.map((item) => {
                      const cat = getCategoryById(item.event.categoryId);
                      return (
                        <motion.div
                          key={item.event.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -60, scale: 0.95 }}
                          className="flex items-start gap-3 p-3 rounded-2xl"
                          style={{
                            background: item.checked
                              ? 'rgba(0,255,136,0.04)'
                              : 'rgba(255,255,255,0.03)',
                            border: `1px solid ${item.checked ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.06)'}`,
                          }}
                        >
                          {/* Check button */}
                          <motion.button
                            onClick={() => {
                              toggleBasketCheck(item.event.id);
                              try { navigator.vibrate?.(8); } catch (_) {}
                            }}
                            className="flex-shrink-0 mt-0.5 cursor-pointer"
                            whileTap={{ scale: 0.85 }}
                          >
                            {item.checked
                              ? <CheckCircle size={22} color="#00ff88" strokeWidth={2} />
                              : <Circle size={22} color="#4b5563" strokeWidth={1.5} />
                            }
                          </motion.button>

                          {/* Event image */}
                          <div className="flex-shrink-0 rounded-xl overflow-hidden" style={{ width: 52, height: 52 }}>
                            <img
                              src={item.event.image}
                              alt={item.event.title}
                              className="w-full h-full object-cover"
                              style={{ opacity: item.checked ? 0.4 : 1 }}
                            />
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <p
                              style={{
                                fontFamily: 'Rethink Sans, sans-serif',
                                fontSize: 14,
                                fontWeight: 700,
                                color: item.checked ? '#6b7280' : 'white',
                                textDecoration: item.checked ? 'line-through' : 'none',
                                marginBottom: 3,
                              }}
                            >
                              {item.event.title}
                            </p>
                            <div className="flex items-center gap-2 flex-wrap">
                              <div className="flex items-center gap-1">
                                <MapPin size={10} color={cat?.color ?? '#6b7280'} strokeWidth={2} />
                                <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280' }}>
                                  {item.event.venue}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock size={10} color={cat?.color ?? '#6b7280'} strokeWidth={2} />
                                <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280' }}>
                                  {item.event.time}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col items-end gap-2 flex-shrink-0">
                            <motion.button
                              onClick={() => removeFromBasket(item.event.id)}
                              className="cursor-pointer p-1"
                              whileTap={{ scale: 0.85 }}
                            >
                              <Trash2 size={14} color="#4b5563" strokeWidth={2} />
                            </motion.button>
                            <motion.button
                              className="cursor-pointer p-1"
                              whileTap={{ scale: 0.85 }}
                            >
                              <Navigation size={14} color="#4b5563" strokeWidth={2} />
                            </motion.button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Share CTA */}
            {basket.length > 0 && (
              <div
                className="px-5 pt-3 pb-6"
                style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
              >
                <motion.button
                  onClick={handleShare}
                  className="w-full py-4 rounded-2xl flex items-center justify-center gap-2.5 cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, #ff5b5b, #ff3333)' }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Share2 size={16} color="white" strokeWidth={2} />
                  <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, fontWeight: 700, color: 'white' }}>
                    Share This Plan
                  </span>
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
