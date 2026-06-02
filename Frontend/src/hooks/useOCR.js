// Frontend/src/hooks/useOCR.js
import { useState, useCallback } from 'react';
import { createWorker } from 'tesseract.js';

/**
 * Custom hook to manage tesseract.js worker lifecycles and run character recognition on screenshot elements.
 */
export function useOCR() {
  const [ocrInProgress, setOcrInProgress] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [error, setError] = useState(null);

  // Perform OCR on an image source (data URL, canvas element, etc.)
  const runOCR = useCallback(async (imageSrc) => {
    if (!imageSrc) {
      setError('No visual source provided for OCR processing');
      return '';
    }

    setOcrInProgress(true);
    setError(null);
    let worker = null;

    try {
      // Create and configure Tesseract Worker
      worker = await createWorker('eng');
      
      // Run recognition
      const { data: { text } } = await worker.recognize(imageSrc);
      
      setExtractedText(text || '');
      setOcrInProgress(false);
      return text || '';
    } catch (err) {
      console.error('OCR processing failure:', err);
      setError('OCR recognition failed to translate image');
      setOcrInProgress(false);
      return '';
    } finally {
      // Always terminate the worker to prevent memory leaks in Single Page Apps
      if (worker) {
        try {
          await worker.terminate();
        } catch (termErr) {
          console.error('Failed to terminate OCR worker:', termErr);
        }
      }
    }
  }, []);

  return {
    runOCR,
    ocrInProgress,
    extractedText,
    ocrError: error,
    setExtractedText,
  };
}
