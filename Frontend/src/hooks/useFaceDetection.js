// Frontend/src/hooks/useFaceDetection.js
import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from '@vladmandic/face-api';

// Pre-trained faceapi weights hosted on the verified github pages CDN with CORS enabled
const MODELS_CDN_URL = 'https://justadudewhohacks.github.io/face-api.js/models/';

/**
 * Custom hook to load face-api.js models and perform face landmarks & box detection.
 */
export function useFaceDetection() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isInitializingRef = useRef(false);

  useEffect(() => {
    if (isInitializingRef.current || modelsLoaded) return;
    isInitializingRef.current = true;

    async function loadFaceModels() {
      try {
        setLoading(true);
        // Load tinyFaceDetector (high speed) and faceLandmark68Net
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODELS_CDN_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODELS_CDN_URL);
        setModelsLoaded(true);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load face-api.js weights:', err);
        setError('Failed to initialize Face Detection engine');
        setLoading(false);
      }
    }

    loadFaceModels();
  }, [modelsLoaded]);

  // Detects faces in a frame
  const detectFaces = useCallback(async (videoElement) => {
    if (!modelsLoaded || !videoElement) return [];
    try {
      // Find faces using TinyFaceDetector and extract 68 landmark points
      const detections = await faceapi
        .detectAllFaces(videoElement, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
        .withFaceLandmarks();
      
      return detections.map(det => ({
        box: det.detection.box, // x, y, width, height, etc.
        score: det.detection.score,
        landmarks: det.landmarks.positions // Array of 68 point coordinates
      }));
    } catch (err) {
      console.error('Face detection runtime error:', err);
      return [];
    }
  }, [modelsLoaded]);

  return {
    detectFaces,
    loadingFaceModels: loading,
    faceError: error,
  };
}
