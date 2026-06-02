// Frontend/src/hooks/useSceneBuilder.js
import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

/**
 * Custom hook to manage the procedural 3D objects state array and skybox assets in the workspace.
 */
export function useSceneBuilder() {
  const [objects, setObjects] = useState([
    // Start with a clean grid floor base
    { id: "floor_default", name: "Spatial Grid Floor", type: "plane", material: "matte", color: "#0f172a", position: [0, 0, 0], rotation: [-Math.PI / 2, 0, 0], scale: [10, 10, 1], opacity: 1.0 }
  ]);
  const [skybox, setSkybox] = useState("daylight");
  const [selectedId, setSelectedId] = useState(null);

  // Clear scene back to a clean default floor
  const clearScene = useCallback(() => {
    setObjects([
      { id: "floor_default", name: "Spatial Grid Floor", type: "plane", material: "matte", color: "#0f172a", position: [0, 0, 0], rotation: [-Math.PI / 2, 0, 0], scale: [10, 10, 1], opacity: 1.0 }
    ]);
    setSelectedId(null);
  }, []);

  // Adds a shape to the workspace
  const addObject = useCallback((type = "cube", color = "#22d3ee") => {
    const newId = uuidv4();
    const newObj = {
      id: newId,
      name: `${type.toUpperCase()}_${newId.substring(0, 4)}`,
      type,
      material: "matte",
      color,
      emissiveColor: color,
      emissiveIntensity: type === 'torus' ? 0.8 : 0.0,
      // Stack new items on top of grid slightly offset
      position: [Math.random() * 2 - 1, 0.5, Math.random() * 2 - 1],
      rotation: [0, 0, 0],
      scale: type === 'plane' ? [3, 3, 1] : [1, 1, 1],
      opacity: 1.0
    };
    
    setObjects(prev => [...prev, newObj]);
    setSelectedId(newId);
    return newId;
  }, []);

  // Deletes an object
  const deleteObject = useCallback((id) => {
    if (id === "floor_default") return; // Keep default floor safe
    setObjects(prev => prev.filter(o => o.id !== id));
    setSelectedId(prev => prev === id ? null : prev);
  }, []);

  // Updates parameters on a shape
  const updateObjectProperty = useCallback((id, updatedProps) => {
    setObjects(prev => prev.map(o => {
      if (o.id === id) {
        return { ...o, ...updatedProps };
      }
      return o;
    }));
  }, []);

  // Translates, scales, or rotates a shape
  const transformObject = useCallback((id, transformType, value) => {
    setObjects(prev => prev.map(o => {
      if (o.id === id) {
        const updated = { ...o };
        if (transformType === 'position') {
          updated.position = [
            o.position[0] + value[0],
            Math.max(0.01, o.position[1] + value[1]), // Prevent dropping beneath floor
            o.position[2] + value[2]
          ];
        } else if (transformType === 'rotation') {
          updated.rotation = [
            o.rotation[0] + value[0],
            o.rotation[1] + value[1],
            o.rotation[2] + value[2]
          ];
        } else if (transformType === 'scale') {
          // Multiply scaling factors
          if (Array.isArray(value)) {
            updated.scale = [
              Math.max(0.1, o.scale[0] + value[0]),
              Math.max(0.1, o.scale[1] + value[1]),
              Math.max(0.1, o.scale[2] + value[2])
            ];
          } else {
            updated.scale = [
              Math.max(0.1, o.scale[0] * value),
              Math.max(0.1, o.scale[1] * value),
              Math.max(0.1, o.scale[2] * value)
            ];
          }
        }
        return updated;
      }
      return o;
    }));
  }, []);

  // Duplicates an object
  const duplicateObject = useCallback((id) => {
    const target = objects.find(o => o.id === id);
    if (!target || id === "floor_default") return;

    const newId = uuidv4();
    const copy = {
      ...target,
      id: newId,
      name: `${target.type.toUpperCase()}_CLONE_${newId.substring(0, 4)}`,
      // Slightly shift duplicate position for visibility
      position: [target.position[0] + 0.6, target.position[1], target.position[2] + 0.6]
    };

    setObjects(prev => [...prev, copy]);
    setSelectedId(newId);
  }, [objects]);

  // Load a complete external scene layout (e.g. from presets or backend AI builders)
  const loadScenePreset = useCallback((presetData) => {
    if (!presetData || !presetData.objects) return;
    
    // Add default floor if not included in preset
    let objectsToLoad = [...presetData.objects];
    const hasFloor = objectsToLoad.some(o => o.id === "floor_default" || o.type === "plane" && o.position[1] === 0);
    
    if (!hasFloor) {
      objectsToLoad.unshift({
        id: "floor_default",
        name: "Spatial Grid Floor",
        type: "plane",
        material: "matte",
        color: "#0f172a",
        position: [0, 0, 0],
        rotation: [-Math.PI / 2, 0, 0],
        scale: [10, 10, 1],
        opacity: 1.0
      });
    }

    setObjects(objectsToLoad);
    setSkybox(presetData.skybox || "daylight");
    setSelectedId(null);
  }, []);

  return {
    objects,
    skybox,
    selectedId,
    setObjects,
    setSkybox,
    setSelectedId,
    clearScene,
    addObject,
    deleteObject,
    updateObjectProperty,
    transformObject,
    duplicateObject,
    loadScenePreset
  };
}

export default useSceneBuilder;
