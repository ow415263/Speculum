/**
 * QRScanner — Full-screen camera + jsQR decoder
 * Matches scan result against gbcProjects[].qrCode → navigates to /project/:id
 */

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { X, Zap, AlertCircle } from 'lucide-react';
import jsQR from 'jsqr';
import { getProjectByQR } from '../data/mock';

type ScanState = 'scanning' | 'found' | 'error';

export function QRScanner() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);

  const [scanState, setScanState] = useState<ScanState>('scanning');
  const [errorMsg, setErrorMsg] = useState('');
  const [foundTitle, setFoundTitle] = useState('');
  const [cameraReady, setCameraReady] = useState(false);

  // Start camera
  useEffect(() => {
    let cancelled = false;

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setCameraReady(true);
        }
      } catch (err) {
        setErrorMsg('Camera access denied. Grant camera permission to scan.');
        setScanState('error');
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // QR scan loop
  useEffect(() => {
    if (!cameraReady) return;

    const tick = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) { rafRef.current = requestAnimationFrame(tick); return; }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code?.data) {
        const project = getProjectByQR(code.data);
        if (project) {
          setScanState('found');
          setFoundTitle(project.projectTitle);
          try { navigator.vibrate?.([20, 10, 40]); } catch (_) {}
          // Stop scanning, navigate after brief success display
          cancelAnimationFrame(rafRef.current);
          streamRef.current?.getTracks().forEach((t) => t.stop());
          setTimeout(() => navigate(`/project/${project.id}`), 900);
          return;
        } else {
          setScanState('error');
          setErrorMsg('QR code not recognised. Try another booth.');
          setTimeout(() => setScanState('scanning'), 2200);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [cameraReady, navigate]);

  const handleClose = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    navigate(-1);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#000',
      zIndex: 100,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
    }}>
      {/* Live camera feed */}
      <video
        ref={videoRef}
        playsInline
        muted
        style={{
          position: 'absolute', inset: 0,
          width: '100%', height: '100%',
          objectFit: 'cover',
          opacity: cameraReady ? 0.7 : 0,
          transition: 'opacity 0.4s ease',
        }}
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Dark vignette */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.7) 100%)',
        pointerEvents: 'none',
      }} />

      {/* Close button */}
      <div style={{
        position: 'absolute',
        top: 'max(env(safe-area-inset-top, 0px), 54px)',
        right: 20,
        zIndex: 10,
      }}>
        <motion.button
          onClick={handleClose}
          whileTap={{ scale: 0.9 }}
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={18} color="white" />
        </motion.button>
      </div>

      {/* Top label */}
      <div style={{
        position: 'absolute',
        top: 'max(env(safe-area-inset-top, 0px), 54px)',
        left: 0, right: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 4, paddingTop: 4,
      }}>
        <p style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 22, fontWeight: 700,
          color: 'white',
          letterSpacing: '0.01em',
        }}>
          Tap In
        </p>
        <p style={{
          fontFamily: 'Rethink Sans, sans-serif',
          fontSize: 13,
          color: 'rgba(255,255,255,0.5)',
        }}>
          Point your camera at a booth QR code
        </p>
      </div>

      {/* Scanning frame */}
      <div style={{ position: 'relative', width: 240, height: 240, zIndex: 10 }}>
        {/* Corner brackets */}
        {[
          { top: 0, left: 0, borderTop: '2.5px solid', borderLeft: '2.5px solid' },
          { top: 0, right: 0, borderTop: '2.5px solid', borderRight: '2.5px solid' },
          { bottom: 0, left: 0, borderBottom: '2.5px solid', borderLeft: '2.5px solid' },
          { bottom: 0, right: 0, borderBottom: '2.5px solid', borderRight: '2.5px solid' },
        ].map((style, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 32, height: 32,
              borderColor: scanState === 'found' ? '#00ff88' : scanState === 'error' ? '#ff5b5b' : 'rgba(255,255,255,0.8)',
              transition: 'border-color 0.3s ease',
              borderRadius: 3,
              ...style,
            }}
          />
        ))}

        {/* Scanning line animation */}
        <AnimatePresence>
          {scanState === 'scanning' && (
            <motion.div
              initial={{ y: 0 }}
              animate={{ y: 220 }}
              transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
              style={{
                position: 'absolute',
                left: 0, right: 0,
                height: 2,
                background: 'linear-gradient(90deg, transparent, rgba(255,91,91,0.8), transparent)',
                borderRadius: 1,
              }}
            />
          )}
        </AnimatePresence>

        {/* State overlays */}
        <AnimatePresence mode="wait">
          {scanState === 'found' && (
            <motion.div
              key="found"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              <motion.div
                animate={{ scale: [0.9, 1.1, 1] }}
                transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              >
                <Zap size={40} color="#00ff88" fill="#00ff88" />
              </motion.div>
            </motion.div>
          )}

          {scanState === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <AlertCircle size={36} color="#ff5b5b" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom status */}
      <div style={{
        position: 'absolute',
        bottom: 'max(env(safe-area-inset-bottom, 0px), 60px)',
        left: 0, right: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
      }}>
        <AnimatePresence mode="wait">
          {scanState === 'found' && (
            <motion.div
              key="found-label"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                padding: '10px 20px',
                borderRadius: 12,
                background: 'rgba(0,255,136,0.12)',
                border: '1px solid rgba(0,255,136,0.3)',
              }}
            >
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 15, fontWeight: 700, color: '#00ff88',
              }}>
                Found: {foundTitle}
              </p>
            </motion.div>
          )}

          {scanState === 'error' && (
            <motion.div
              key="error-label"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                padding: '10px 20px', borderRadius: 12,
                background: 'rgba(255,91,91,0.12)',
                border: '1px solid rgba(255,91,91,0.3)',
              }}
            >
              <p style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 14, color: '#ff9999',
              }}>
                {errorMsg}
              </p>
            </motion.div>
          )}

          {scanState === 'scanning' && !cameraReady && (
            <motion.p
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                fontFamily: 'Rethink Sans, sans-serif',
                fontSize: 13, color: 'rgba(255,255,255,0.4)',
              }}
            >
              Starting camera...
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
