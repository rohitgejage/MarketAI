// Frontend/src/hooks/useCamera.js
import { useState, useCallback, useRef } from 'react';

/**
 * Custom hook to manage the webcam lifecycle and snapshot captures.
 */
export function useCamera() {
  const [active, setActive] = useState(false);
  const [error, setError] = useState(null);
  const webcamRef = useRef(null);

  // Starts the camera stream
  const startCamera = useCallback(() => {
    setError(null);
    setActive(true);
  }, []);

  // Stops the camera stream
  const stopCamera = useCallback(() => {
    setActive(false);
    setError(null);
  }, []);

  // Captures a base64 or blob snapshot from the react-webcam component
  const captureScreenshot = useCallback(() => {
    if (webcamRef.current) {
      return webcamRef.current.getScreenshot();
    }
    return null;
  }, []);

  return {
    active,
    error,
    webcamRef,
    startCamera,
    stopCamera,
    captureScreenshot,
  };
}
