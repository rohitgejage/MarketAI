// Frontend/src/vison/FaceDetection.jsx
import React, { useEffect, useRef } from 'react';
import { ShieldAlert } from 'lucide-react';

/**
 * FaceDetection Component
 * Performs face tracking on a loop and renders facial landmark dots and bounds.
 */
export function FaceDetection({ active, webcamRef, detectFaces, onFacesDetected, loadingFaceModels, faceError }) {
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  const previousTimeRef = useRef(null);
  const previousCountRef = useRef(-1);

  // Core face-tracking loop
  const faceLoop = async (time) => {
    // Run every 150ms (around 6 FPS) for smooth overlays and optimal client-side CPU consumption
    if (previousTimeRef.current === null || time - previousTimeRef.current > 150) {
      previousTimeRef.current = time;

      if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState === 4) {
        const video = webcamRef.current.video;
        const canvas = canvasRef.current;

        if (canvas) {
          const ctx = canvas.getContext('2d');

          // Match canvas size to video aspect ratio
          const videoWidth = video.videoWidth;
          const videoHeight = video.videoHeight;
          if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
            canvas.width = videoWidth;
            canvas.height = videoHeight;
          }

          // Run face-api.js detection
          const detections = await detectFaces(video);
          
          // Prevent infinite render loops by only triggering parent updates when identified counts change
          if (detections.length !== previousCountRef.current) {
            previousCountRef.current = detections.length;
            onFacesDetected(detections);
          }

          // Clear previous drawings
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Render face indicators
          detections.forEach(face => {
            const { x, y, width, height } = face.box;

            // Draw Face Boundary Box
            ctx.strokeStyle = '#c084fc'; // purple-400
            ctx.lineWidth = 2.5;
            ctx.setLineDash([6, 4]); // Dashed futuristic boundary
            ctx.strokeRect(x, y, width, height);
            ctx.setLineDash([]); // Reset to solid lines

            // Draw Face Landmarks (68-point facial mesh)
            ctx.fillStyle = '#f472b6'; // pink-400
            face.landmarks.forEach(pt => {
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, 2, 0, 2 * Math.PI);
              ctx.fill();
            });

            // Draw Target Tracker Reticle inside center of face
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x + width / 2, y + height / 2, Math.min(width, height) / 5, 0, 2 * Math.PI);
            ctx.stroke();
          });
        }
      }
    }

    if (active) {
      requestRef.current = requestAnimationFrame(faceLoop);
    }
  };

  useEffect(() => {
    if (active && !loadingFaceModels && !faceError) {
      requestRef.current = requestAnimationFrame(faceLoop);
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [active, loadingFaceModels, faceError, detectFaces]);

  // Clean canvas on deactivate
  useEffect(() => {
    if (!active && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [active]);

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Target Canvas to draw facial points */}
      <canvas ref={canvasRef} className="w-full h-full object-cover rounded-3xl" />

      {/* Models Loading Overlay */}
      {active && loadingFaceModels && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-auto rounded-3xl z-40">
          <div className="relative flex items-center justify-center mb-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-t-2 border-purple-400"></div>
          </div>
          <p className="text-purple-400 font-semibold tracking-wider text-xs uppercase animate-pulse">
            Calibrating Face Landmark Cortex...
          </p>
        </div>
      )}

      {/* Model Error Overlay */}
      {active && faceError && (
        <div className="absolute bottom-4 left-4 bg-red-950/90 border border-red-500/30 px-4 py-3 rounded-2xl flex items-center gap-3 backdrop-blur-md z-30 pointer-events-auto">
          <ShieldAlert className="text-red-400" size={18} />
          <span className="text-red-200 text-xs font-semibold">{faceError}</span>
        </div>
      )}
    </div>
  );
}

export default FaceDetection;
