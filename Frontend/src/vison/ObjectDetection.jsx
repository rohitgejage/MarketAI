// Frontend/src/vison/ObjectDetection.jsx
import React, { useEffect, useRef } from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';

/**
 * ObjectDetection Component
 * Runs detection frames on a timer and draws stylized neon bounding boxes.
 */
export function ObjectDetection({ active, webcamRef, detectObjects, onObjectsDetected, loadingModel, modelError }) {
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  const previousTimeRef = useRef(null);
  const previousClassesRef = useRef('');

  // Core detection loop
  const detectionLoop = async (time) => {
    // Throttling to run every 120ms (around 8 FPS) to maintain excellent client-side performance
    if (previousTimeRef.current === null || time - previousTimeRef.current > 120) {
      previousTimeRef.current = time;
      
      if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState === 4) {
        const video = webcamRef.current.video;
        const canvas = canvasRef.current;
        
        if (canvas) {
          const ctx = canvas.getContext('2d');
          
          // Align canvas sizes to video resolution
          const videoWidth = video.videoWidth;
          const videoHeight = video.videoHeight;
          if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
            canvas.width = videoWidth;
            canvas.height = videoHeight;
          }

          // Run COCO-SSD object detection
          const detections = await detectObjects(video);
          
          // Prevent infinite render loops by only triggering parent updates when identified categories change
          const currentClasses = detections.map(d => d.class).sort().join(',');
          if (currentClasses !== previousClassesRef.current) {
            previousClassesRef.current = currentClasses;
            onObjectsDetected(detections);
          }

          // Clear previous canvas drawing
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Draw custom neon bounding boxes
          detections.forEach(det => {
            const [x, y, width, height] = det.bbox;

            // Draw bounding border
            ctx.strokeStyle = '#22d3ee'; // cyan-400
            ctx.lineWidth = 3;
            ctx.shadowColor = '#06b6d4';
            ctx.shadowBlur = 10;
            ctx.strokeRect(x, y, width, height);
            
            // Draw translucent backing fill
            ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
            ctx.shadowBlur = 0; // Turn off shadows for fills
            ctx.fillRect(x, y, width, height);

            // Draw header label tag
            const labelText = `${det.class.toUpperCase()} (${Math.round(det.score * 100)}%)`;
            ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
            const textWidth = ctx.measureText(labelText).width;
            
            // Tag box backing
            ctx.fillStyle = '#0891b2'; // cyan-600
            ctx.fillRect(x - 1.5, y - 24, textWidth + 16, 24);
            
            // Draw text
            ctx.fillStyle = '#ffffff';
            ctx.fillText(labelText, x + 8, y - 8);
          });
        }
      }
    }
    
    if (active) {
      requestRef.current = requestAnimationFrame(detectionLoop);
    }
  };

  useEffect(() => {
    if (active && !loadingModel && !modelError) {
      requestRef.current = requestAnimationFrame(detectionLoop);
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [active, loadingModel, modelError, detectObjects]);

  // Clean canvas on deactivate
  useEffect(() => {
    if (!active && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [active]);

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {/* Absolute canvas mapped completely over webcam video */}
      <canvas ref={canvasRef} className="w-full h-full object-cover rounded-3xl" />
      
      {/* Model Loading HUD overlay */}
      {active && loadingModel && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-auto rounded-3xl">
          <div className="relative flex items-center justify-center mb-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-t-2 border-cyan-400"></div>
          </div>
          <p className="text-cyan-400 font-semibold tracking-wider text-xs uppercase animate-pulse">
            Configuring Object Detection Cortex...
          </p>
        </div>
      )}

      {/* Model Error overlay */}
      {active && modelError && (
        <div className="absolute bottom-4 right-4 bg-red-950/90 border border-red-500/30 px-4 py-3 rounded-2xl flex items-center gap-3 backdrop-blur-md z-30 pointer-events-auto">
          <AlertCircle className="text-red-400" size={18} />
          <span className="text-red-200 text-xs font-semibold">{modelError}</span>
        </div>
      )}
    </div>
  );
}

export default ObjectDetection;
