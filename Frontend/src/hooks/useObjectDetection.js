// Frontend/src/hooks/useObjectDetection.js
import { useState, useEffect, useRef, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

// Ensure TensorFlow.js backend is properly initialized
let tfInitialized = false;
async function initializeTf() {
  if (!tfInitialized) {
    await tf.ready();
    tfInitialized = true;
  }
}

/**
 * Custom hook to initialize the COCO-SSD model and run real-time object detection on webcam video frames.
 */
export function useObjectDetection() {
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isInitializingRef = useRef(false);

  // Load the coco-ssd model
  useEffect(() => {
    if (isInitializingRef.current || model) return;
    isInitializingRef.current = true;

    async function loadModel() {
      try {
        setLoading(true);
        await initializeTf();
        // Load the lightweight COCO-SSD object detection model
        const ssdModel = await cocoSsd.load({
          base: 'lite_mobilenet_v2', // Use lightweight model for real-time mobile/desktop browser speeds
        });
        setModel(ssdModel);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load COCO-SSD model:', err);
        setError('Failed to initialize Object Detection engine');
        setLoading(false);
      }
    }

    loadModel();
  }, [model]);

  // Runs object detection on a media element (video/canvas/image)
  const detectObjects = useCallback(async (imageElement) => {
    if (!model || !imageElement) return [];
    try {
      // Run prediction
      const predictions = await model.detect(imageElement);
      
      // Filter predictions for common items requested by user
      const targetLabels = [
        'person', 'laptop', 'cell phone', 'mobile phone', 'keyboard', 
        'mouse', 'bottle', 'chair', 'cup', 'book', 'monitor', 'dining table'
      ];
      
      return predictions.map(p => ({
        bbox: p.bbox, // [x, y, width, height]
        class: p.class === 'cell phone' ? 'mobile phone' : p.class,
        score: p.score
      })).filter(prediction => 
        targetLabels.includes(prediction.class) && prediction.score > 0.45
      );
    } catch (err) {
      console.error('Object detection processing error:', err);
      return [];
    }
  }, [model]);

  return {
    detectObjects,
    loadingModel: loading,
    modelError: error,
  };
}
