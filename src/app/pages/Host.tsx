import { useState } from 'react';
import { motion } from 'motion/react';
import { Mic2, MapPin, Clock, Users, ChevronRight, Plus } from 'lucide-react';
import { categories } from '../data/mock';

const STEPS = ['Details', 'Location', 'Audience', 'Preview'];

export function Host() {
  const [step, setStep] = useState(0);
  const [eventName, setEventName] = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full bg-black overflow-hidden">
      <div className="flex-1 overflow-y-auto px-4">
        {/* Header */}
        <div className="pt-3 pb-5">
          <div className="flex items-center gap-3 mb-1">
            <div
              className="p-2 rounded-xl"
              style={{ background: 'rgba(255,91,91,0.15)', border: '1px solid rgba(255,91,91,0.3)' }}
            >
              <Mic2 size={18} color="#ff5b5b" strokeWidth={2} />
            </div>
            <div>
              <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: 'white', fontWeight: 700 }}>
                Host an Event
              </h1>
              <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#4b5563' }}>
                Share something with the city
              </p>
            </div>
          </div>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <motion.div
                className="flex items-center justify-center rounded-full"
                style={{
                  width: 28,
                  height: 28,
                  background: i <= step ? '#ff5b5b' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${i <= step ? '#ff5b5b' : 'rgba(255,255,255,0.1)'}`,
                }}
                animate={{ scale: i === step ? 1.1 : 1 }}
              >
                <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, fontWeight: 700, color: i <= step ? 'white' : '#4b5563' }}>
                  {i + 1}
                </span>
              </motion.div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-px" style={{ background: i < step ? '#ff5b5b' : 'rgba(255,255,255,0.08)', width: 20 }} />
              )}
            </div>
          ))}
          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#6b7280', marginLeft: 4 }}>
            {STEPS[step]}
          </span>
        </div>

        {/* Form fields */}
        <div className="flex flex-col gap-4">
          {/* Event name */}
          <div>
            <label style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
              Event Name
            </label>
            <div
              className="rounded-2xl px-4 py-3"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <input
                type="text"
                placeholder="What's happening..."
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                style={{
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  fontFamily: 'Rethink Sans, sans-serif',
                  fontSize: 15,
                  color: 'white',
                  width: '100%',
                }}
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
              Category
            </label>
            <div className="flex gap-2 flex-wrap">
              {categories.slice(0, 6).map((cat) => (
                <motion.button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-full cursor-pointer"
                  style={{
                    background: selectedCat === cat.id ? `${cat.color}22` : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${selectedCat === cat.id ? `${cat.color}66` : 'rgba(255,255,255,0.08)'}`,
                  }}
                  whileTap={{ scale: 0.94 }}
                >
                  <span style={{ fontSize: 14 }}>{cat.emoji}</span>
                  <span style={{
                    fontFamily: 'Rethink Sans, sans-serif',
                    fontSize: 12,
                    color: selectedCat === cat.id ? cat.color : '#9ca3af',
                    fontWeight: selectedCat === cat.id ? 700 : 400,
                  }}>
                    {cat.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Time & Location info cards */}
          {[
            { icon: <Clock size={16} color="#6b7280" />, label: 'Date & Time', value: 'Set a date...' },
            { icon: <MapPin size={16} color="#6b7280" />, label: 'Location', value: 'Pick a spot...' },
            { icon: <Users size={16} color="#6b7280" />, label: 'Capacity', value: 'Set limit...' },
          ].map((field) => (
            <motion.div
              key={field.label}
              className="flex items-center gap-3 px-4 py-4 rounded-2xl cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              whileTap={{ scale: 0.98 }}
            >
              {field.icon}
              <div className="flex-1">
                <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280', marginBottom: 2 }}>
                  {field.label}
                </p>
                <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: '#9ca3af' }}>
                  {field.value}
                </p>
              </div>
              <ChevronRight size={14} color="#4b5563" />
            </motion.div>
          ))}

          {/* Your past events */}
          <div className="mt-4">
            <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 11, color: '#6b7280', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 12 }}>
              Your Events
            </p>
            <motion.div
              className="flex items-center gap-3 p-4 rounded-2xl cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1.5px dashed rgba(255,255,255,0.08)' }}
              whileTap={{ scale: 0.98 }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(255,91,91,0.12)', border: '1px solid rgba(255,91,91,0.2)' }}
              >
                <Plus size={16} color="#ff5b5b" strokeWidth={2} />
              </div>
              <div>
                <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 14, color: 'white', fontWeight: 700 }}>
                  Create your first event
                </p>
                <p style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 12, color: '#6b7280' }}>
                  Let the city discover what you're making
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="px-4 pb-6 pt-4 flex-shrink-0">
        <motion.button
          onClick={() => setStep((s) => Math.min(3, s + 1))}
          className="w-full py-4 rounded-2xl flex items-center justify-center cursor-pointer"
          style={{ background: 'linear-gradient(135deg, #ff5b5b, #ff3333)' }}
          whileTap={{ scale: 0.97 }}
        >
          <span style={{ fontFamily: 'Rethink Sans, sans-serif', fontSize: 15, fontWeight: 700, color: 'white' }}>
            {step < 3 ? 'Continue →' : 'Publish Event'}
          </span>
        </motion.button>
      </div>
    </div>
  );
}
