// Frontend/src/hooks/useSpatialVoice.js
import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook to listen to voice commands inside the 3D creation canvas and trigger adjustments.
 * @param {Object} actions - Handlers to manipulate the active scene objects.
 * @param {Function} actions.addObject - Adds a new object.
 * @param {Function} actions.deleteObject - Deletes selected object.
 * @param {Function} actions.updateObjectProperty - Updates material or color of selected object.
 * @param {Function} actions.transformObject - Translates, rotates or scales the selected item.
 * @param {Function} actions.duplicateObject - Duplicates selected item.
 * @param {Function} actions.clearScene - Clears all elements.
 * @param {Object} selectedId - Selected object identifier.
 */
export function useSpatialVoice(actions, selectedId) {
  const [listening, setListening] = useState(false);
  const recogRef = useRef(null);
  const shouldListenRef = useRef(false);

  const processVoiceCommand = useCallback((transcript) => {
    const text = transcript.toLowerCase().trim();
    console.log("3D Workspace Speech Command Heard:", text);

    // 1. ADD OBJECTS
    // Command format: "create [shape] [color]" (e.g. "create cube red")
    if (text.startsWith('create') || text.startsWith('add')) {
      const parts = text.split(' ');
      let type = 'cube';
      let color = '#22d3ee'; // default cyan

      if (parts.includes('sphere')) type = 'sphere';
      else if (parts.includes('cylinder')) type = 'cylinder';
      else if (parts.includes('cone')) type = 'cone';
      else if (parts.includes('torus')) type = 'torus';
      else if (parts.includes('plane')) type = 'plane';

      // Basic color translator
      if (parts.includes('red')) color = '#ef4444';
      else if (parts.includes('blue')) color = '#3b82f6';
      else if (parts.includes('green')) color = '#10b981';
      else if (parts.includes('purple')) color = '#a855f7';
      else if (parts.includes('pink')) color = '#ec4899';
      else if (parts.includes('yellow')) color = '#f59e0b';
      else if (parts.includes('gold')) color = '#d97706';
      else if (parts.includes('white')) color = '#ffffff';
      else if (parts.includes('black')) color = '#0f172a';

      actions.addObject(type, color);
      return;
    }

    // 2. DELETE SELECTED
    if (text.includes('delete selected') || text.includes('remove selected') || text.includes('delete object')) {
      if (selectedId) actions.deleteObject(selectedId);
      return;
    }

    // 3. CLEAR ALL
    if (text.includes('clear scene') || text.includes('delete all') || text.includes('clear workspace')) {
      actions.clearScene();
      return;
    }

    // 4. DUPLICATE OBJECT
    if (text.includes('duplicate object') || text.includes('duplicate selected') || text.includes('clone object')) {
      if (selectedId) actions.duplicateObject(selectedId);
      return;
    }

    // 5. CHANGE MATERIAL OR COLOR
    if (text.includes('change color to') || text.includes('make it')) {
      let color = '';
      if (text.includes('red')) color = '#ef4444';
      else if (text.includes('blue')) color = '#3b82f6';
      else if (text.includes('green')) color = '#10b981';
      else if (text.includes('purple')) color = '#a855f7';
      else if (text.includes('pink')) color = '#ec4899';
      else if (text.includes('yellow')) color = '#f59e0b';
      else if (text.includes('gold')) color = '#d97706';
      else if (text.includes('white')) color = '#ffffff';

      if (color && selectedId) {
        actions.updateObjectProperty(selectedId, { color });
      }
      return;
    }

    // 6. TRANSLATE POSITIONS
    // Format: "move [left/right/up/down/forward/backward]"
    if (text.startsWith('move') && selectedId) {
      const step = 0.5;
      let posDiff = [0, 0, 0];

      if (text.includes('left')) posDiff = [-step, 0, 0];
      else if (text.includes('right')) posDiff = [step, 0, 0];
      else if (text.includes('up')) posDiff = [0, step, 0];
      else if (text.includes('down')) posDiff = [0, -step, 0];
      else if (text.includes('forward') || text.includes('front')) posDiff = [0, 0, -step];
      else if (text.includes('backward') || text.includes('back')) posDiff = [0, 0, step];

      actions.transformObject(selectedId, 'position', posDiff);
      return;
    }

    // 7. ROTATION
    // Format: "rotate [left/right]"
    if (text.startsWith('rotate') && selectedId) {
      const angle = Math.PI / 8; // 22.5 degrees
      let rotDiff = [0, 0, 0];

      if (text.includes('left')) rotDiff = [0, -angle, 0];
      else if (text.includes('right')) rotDiff = [0, angle, 0];
      else if (text.includes('up') || text.includes('forward')) rotDiff = [-angle, 0, 0];
      else if (text.includes('down') || text.includes('back')) rotDiff = [angle, 0, 0];

      actions.transformObject(selectedId, 'rotation', rotDiff);
      return;
    }

    // 8. SCALING
    // Format: "scale [up/down]" or "make it larger/smaller"
    if ((text.includes('scale') || text.includes('make it')) && selectedId) {
      let scaleMultiplier = 1.0;
      if (text.includes('up') || text.includes('larger') || text.includes('bigger')) {
        scaleMultiplier = 1.25;
      } else if (text.includes('down') || text.includes('smaller')) {
        scaleMultiplier = 0.8;
      }

      if (scaleMultiplier !== 1.0) {
        actions.transformObject(selectedId, 'scale', scaleMultiplier);
      }
      return;
    }

  }, [actions, selectedId]);

  const startVoice = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    
    shouldListenRef.current = true;
    if (recogRef.current) return;

    try {
      const r = new SR();
      r.continuous = true;
      r.interimResults = false;
      r.lang = 'en-US';

      r.onresult = (e) => {
        const result = e.results[e.results.length - 1][0].transcript;
        processVoiceCommand(result);
      };

      r.onend = () => {
        if (shouldListenRef.current && recogRef.current) {
          try { recogRef.current.start(); } catch (_) {}
        }
      };

      r.start();
      recogRef.current = r;
      setListening(true);
    } catch (err) {
      console.error("3D Speech Recognition initialization failure:", err);
    }
  }, [processVoiceCommand]);

  const stopVoice = useCallback(() => {
    shouldListenRef.current = false;
    if (recogRef.current) {
      recogRef.current.stop();
      recogRef.current = null;
    }
    setListening(false);
  }, []);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      if (recogRef.current) {
        recogRef.current.stop();
      }
    };
  }, []);

  return {
    listening,
    startVoice,
    stopVoice
  };
}

export default useSpatialVoice;
