import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';

export function XPToast() {
  const { pendingXPToast, clearPendingXPToast, tierColor } = useApp();

  useEffect(() => {
    if (!pendingXPToast) return;
    const t = setTimeout(clearPendingXPToast, 2200);
    return () => clearTimeout(t);
  }, [pendingXPToast, clearPendingXPToast]);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 96,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 999,
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence mode="wait">
        {pendingXPToast && (
          <motion.div
            key={pendingXPToast.id}
            initial={{ opacity: 0, y: 20, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 16px 9px 12px',
              borderRadius: 999,
              background: 'rgba(12,12,12,0.92)',
              border: `1.5px solid ${tierColor}55`,
              boxShadow: `0 4px 24px rgba(0,0,0,0.6), 0 0 0 1px ${tierColor}22`,
              backdropFilter: 'blur(12px)',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Glow dot */}
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 0.6 }}
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: tierColor,
                boxShadow: `0 0 8px ${tierColor}`,
              }}
            />

            {/* Amount */}
            <span
              style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 13,
                fontWeight: 800,
                color: tierColor,
                letterSpacing: '-0.01em',
              }}
            >
              +{pendingXPToast.amount} XP
            </span>

            {/* Separator */}
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 11 }}>·</span>

            {/* Label */}
            <span
              style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 12,
                color: 'rgba(255,255,255,0.65)',
                textTransform: 'capitalize',
              }}
            >
              {pendingXPToast.label}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
