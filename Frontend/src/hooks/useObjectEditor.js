// Frontend/src/hooks/useObjectEditor.js
import { useState, useCallback } from 'react';

/**
 * Custom hook to manage active transform state settings (move/rotate/scale) and snap increments inside the 3D editor.
 */
export function useObjectEditor() {
  const [transformMode, setTransformMode] = useState('translate'); // translate | rotate | scale
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [snapIncrement, setSnapIncrement] = useState(0.5); // Grid snapping offset threshold

  const toggleSnap = useCallback(() => {
    setSnapEnabled(prev => !prev);
  }, []);

  const cycleTransformMode = useCallback(() => {
    setTransformMode(prev => {
      if (prev === 'translate') return 'rotate';
      if (prev === 'rotate') return 'scale';
      return 'translate';
    });
  }, []);

  return {
    transformMode,
    snapEnabled,
    snapIncrement,
    setTransformMode,
    setSnapEnabled,
    setSnapIncrement,
    toggleSnap,
    cycleTransformMode
  };
}

export default useObjectEditor;
