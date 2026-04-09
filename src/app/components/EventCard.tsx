import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, animate } from 'motion/react';
import { Clock, MapPin, Users, DollarSign, CheckCircle } from 'lucide-react';
import { Event } from '../data/mock';
import { useApp } from '../context/AppContext';

interface EventCardProps {
  event: Event;
  color: string;
  gradient: [string, string];
  onViewDetail: (event: Event) => void;
  onBasketAdd: (event: Event) => void;
}

export function EventCard({ event, color, gradient, onViewDetail, onBasketAdd }: EventCardProps) {
  const { isInBasket, addToBasket, removeFromBasket } = useApp();
  const inBasket = isInBasket(event.id);

  const x = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 30 });
  const dragStartX = useRef(0);
  const isDragging = useRef(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragSelecting, setIsDragSelecting] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Card scale grows on hover/press
  const scale = isHovered ? 1.03 : 1;

  // Background fill from left when dragging right (adding to basket)
  const fillOpacity = useTransform(x, [0, 80], [0, 1]);
  const bgColor = useTransform(x, [0, 80], ['rgba(0,255,136,0)', 'rgba(0,255,136,0.25)']);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    setIsHovered(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const delta = e.clientX - dragStartX.current;
    if (delta > 0) {
      x.set(Math.min(100, delta));
      if (delta > 60 && !isDragSelecting) {
        setIsDragSelecting(true);
        try { navigator.vibrate?.(15); } catch (_) {}
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const delta = e.clientX - dragStartX.current;
    isDragging.current = false;
    setIsHovered(false);

    if (Math.abs(delta) < 8 && !isDragSelecting) {
      // Tap — view detail
      x.set(0);
      setIsDragSelecting(false);
      onViewDetail(event);
      return;
    }

    if (isDragSelecting || delta > 60) {
      // Drag right — add to basket
      animate(x, 100, { duration: 0.1 }).then(() => {
        animate(x, 0, { type: 'spring', stiffness: 300, damping: 30 });
      });
      if (!inBasket) {
        addToBasket(event);
        onBasketAdd(event);
        setJustAdded(true);
        try { navigator.vibrate?.([20, 10, 40]); } catch (_) {}
        setTimeout(() => setJustAdded(false), 2000);
      }
    } else {
      animate(x, 0, { type: 'spring', stiffness: 400, damping: 35 });
    }
    setIsDragSelecting(false);
  };

  const handlePointerCancel = () => {
    isDragging.current = false;
    setIsHovered(false);
    setIsDragSelecting(false);
    animate(x, 0, { type: 'spring', stiffness: 400, damping: 35 });
  };

  return (
    <motion.div
      className="relative rounded-2xl overflow-hidden cursor-pointer select-none flex-shrink-0"
      style={{
        scale,
        transition: 'transform 0.2s ease',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      {/* Event image */}
      <div className="relative" style={{ height: 160 }}>
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover"
          draggable={false}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.1) 60%)' }}
        />

        {/* Drag-to-add indicator fills from left */}
        <motion.div
          className="absolute inset-0"
          style={{ backgroundColor: bgColor as any, opacity: fillOpacity }}
        />

        {/* Add indicator */}
        {(isDragSelecting || justAdded) && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute top-3 right-3 rounded-full p-1.5 flex items-center gap-1.5"
            style={{ background: 'rgba(0,255,136,0.9)', backdropFilter: 'blur(8px)' }}
          >
            <CheckCircle size={14} color="#000" strokeWidth={2.5} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, fontWeight: 700, color: '#000' }}>
              {justAdded && !isDragSelecting ? 'Added!' : 'Add to Plan'}
            </span>
          </motion.div>
        )}

        {/* In basket badge */}
        {inBasket && !isDragSelecting && !justAdded && (
          <div
            className="absolute top-3 right-3 rounded-full px-2 py-1"
            style={{ background: 'rgba(0,255,136,0.2)', border: '1px solid rgba(0,255,136,0.5)' }}
          >
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 10, color: '#00ff88', fontWeight: 600 }}>
              ✓ In Plan
            </span>
          </div>
        )}

        {/* Date badge */}
        <div
          className="absolute top-3 left-3 rounded-full px-2.5 py-1"
          style={{ background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.15)' }}
        >
          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#e5e7eb', fontWeight: 500 }}>
            {event.date}
          </span>
        </div>

        {/* Slide indicator arrow */}
        <motion.div
          className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1"
          style={{ opacity: isDragSelecting ? 0 : 0.4 }}
        >
          <motion.div
            animate={{ x: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
          >
            <span style={{ fontSize: 20 }}>→</span>
          </motion.div>
        </motion.div>
      </div>

      {/* Card info */}
      <motion.div
        className="p-3"
        style={{ background: '#141414', border: `1px solid ${color}22`, borderTop: 'none' }}
        animate={{ height: isHovered ? 'auto' : 'auto' }}
      >
        <h3
          style={{
            fontFamily: 'Rethink Sans, sans-serif',
            fontWeight: 700,
            fontSize: 15,
            color: 'white',
            marginBottom: 6,
          }}
        >
          {event.title}
        </h3>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <div className="flex items-center gap-1">
            <MapPin size={11} color={color} strokeWidth={2} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#9ca3af' }}>
              {event.venue}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={11} color={color} strokeWidth={2} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#9ca3af' }}>
              {event.time}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Users size={11} color={color} strokeWidth={2} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#9ca3af' }}>
              {event.attendees.toLocaleString()} going
            </span>
          </div>
          <div className="flex items-center gap-1">
            <DollarSign size={11} color={color} strokeWidth={2} />
            <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#9ca3af' }}>
              {event.price}
            </span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex gap-1.5 mt-2 flex-wrap">
          {event.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-full"
              style={{
                background: `${color}18`,
                border: `1px solid ${color}33`,
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 10,
                color: `${color}cc`,
                fontWeight: 500,
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
