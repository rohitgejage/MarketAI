// Frontend/src/vison/CameraView.jsx
import React from 'react';
import Webcam from 'react-webcam';
import { Camera, CameraOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * CameraView Component
 * Renders the live webcam stream inside a modern glassmorphic window.
 */
export function CameraView({ active, webcamRef, startCamera, stopCamera }) {
  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: 'user',
  };

  return (
    <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-slate-950/80 border border-white/10 shadow-2xl flex flex-col items-center justify-center backdrop-blur-md">
      
      {/* Absolute futuristic decorative HUD frames */}
      <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-400 opacity-60"></div>
      <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-cyan-400 opacity-60"></div>
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-cyan-400 opacity-60"></div>
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-400 opacity-60"></div>

      <AnimatePresence mode="wait">
        {active ? (
          <motion.div
            key="webcam"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full relative"
          >
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={videoConstraints}
              className="w-full h-full object-cover rounded-3xl"
              id="vision-webcam"
            />
            {/* Live recording blinking indicator */}
            <div className="absolute top-6 left-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-red-500/30 backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-red-400">Live Video</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="disabled"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center gap-4 text-center p-8 relative z-10"
          >
            <div className="w-20 h-20 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shadow-lg shadow-cyan-500/5 mb-2">
              <CameraOff className="text-cyan-400" size={36} />
            </div>
            <h3 className="text-xl font-bold text-white tracking-wide">Camera Feed Offline</h3>
            <p className="text-gray-400 text-sm max-w-xs leading-relaxed">
              Activate the system's vision cortex to initialize real-time object detection and scene analysis.
            </p>
            <button
              onClick={startCamera}
              className="mt-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm transition-all duration-300 shadow-lg shadow-cyan-500/20 active:scale-95"
            >
              Start Camera System
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CameraView;
