// Frontend/src/services/worldBuilderService.js

/**
 * Service to manage local coordinate caching, scene saving/loading, and client-side design presets.
 */
export const worldBuilderService = {
  /**
   * Saves the current 3D workspace configuration to localStorage.
   */
  saveScene: (name, objects, skybox = "daylight") => {
    try {
      const savedScenes = JSON.parse(localStorage.getItem('spatial_saved_scenes') || '{}');
      savedScenes[name] = {
        objects,
        skybox,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem('spatial_saved_scenes', JSON.stringify(savedScenes));
      return true;
    } catch (error) {
      console.error('Failed to save scene locally:', error);
      return false;
    }
  },

  /**
   * Loads a saved workspace configuration.
   */
  loadScene: (name) => {
    try {
      const savedScenes = JSON.parse(localStorage.getItem('spatial_saved_scenes') || '{}');
      return savedScenes[name] || null;
    } catch (error) {
      console.error('Failed to load scene:', error);
      return null;
    }
  },

  /**
   * Lists all user-saved scenes.
   */
  listSavedScenes: () => {
    try {
      const savedScenes = JSON.parse(localStorage.getItem('spatial_saved_scenes') || '{}');
      return Object.entries(savedScenes).map(([name, data]) => ({
        name,
        updatedAt: data.updatedAt,
        objectCount: data.objects.length
      }));
    } catch (error) {
      console.error('Failed to list scenes:', error);
      return [];
    }
  },

  /**
   * Deletes a locally saved scene.
   */
  deleteScene: (name) => {
    try {
      const savedScenes = JSON.parse(localStorage.getItem('spatial_saved_scenes') || '{}');
      if (savedScenes[name]) {
        delete savedScenes[name];
        localStorage.setItem('spatial_saved_scenes', JSON.stringify(savedScenes));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to delete scene:', error);
      return false;
    }
  },

  /**
   * Retrieves high-fidelity structural presets for immediate local assembly offline.
   */
  getPreset: (type) => {
    const presets = {
      gaming: {
        skybox: "neon",
        objects: [
          { id: "floor", name: "Floor Base", type: "plane", material: "metal", color: "#1e293b", position: [0, 0, 0], rotation: [-Math.PI / 2, 0, 0], scale: [12, 12, 1], opacity: 1.0 },
          { id: "desk", name: "Gaming Desk", type: "cube", material: "wood", color: "#3e2723", position: [0, 0.45, 0], rotation: [0, 0, 0], scale: [3.5, 0.9, 1.4], opacity: 1.0 },
          { id: "monitor", name: "UltraWide Screen", type: "cube", material: "glass", color: "#0d0e15", position: [0, 1.2, -0.3], rotation: [0, 0, 0], scale: [2.2, 0.7, 0.15], opacity: 1.0 },
          { id: "speaker_l", name: "RGB Fan Left", type: "cylinder", material: "neon", color: "#00f0ff", position: [-1.4, 1.1, -0.2], rotation: [0, 0, 0], scale: [0.2, 0.4, 0.2], opacity: 1.0 },
          { id: "speaker_r", name: "RGB Fan Right", type: "cylinder", material: "neon", color: "#ff007f", position: [1.4, 1.1, -0.2], rotation: [0, 0, 0], scale: [0.2, 0.4, 0.2], opacity: 1.0 },
          { id: "chair", name: "Gaming Chair Seat", type: "cube", material: "matte", color: "#000000", position: [0, 0.55, 1.1], rotation: [0, 0, 0], scale: [0.7, 0.15, 0.7], opacity: 1.0 },
          { id: "chair_back", name: "Gaming Chair Backrest", type: "cube", material: "matte", color: "#ff0000", position: [0, 1.1, 1.45], rotation: [0, 0, 0], scale: [0.7, 1.0, 0.15], opacity: 1.0 },
          { id: "led_strip", name: "Desk Backlight Glow", type: "cube", material: "neon", color: "#a855f7", position: [0, 0.92, -0.68], rotation: [0, 0, 0], scale: [3.4, 0.05, 0.05], opacity: 1.0 }
        ]
      },
      bedroom: {
        skybox: "sunset",
        objects: [
          { id: "floor", name: "Floor Wood", type: "plane", material: "wood", color: "#8d6e63", position: [0, 0, 0], rotation: [-Math.PI / 2, 0, 0], scale: [10, 10, 1], opacity: 1.0 },
          { id: "bed_frame", name: "Bed Base", type: "cube", material: "wood", color: "#5d4037", position: [0, 0.2, 0.5], rotation: [0, 0, 0], scale: [2.5, 0.4, 3.2], opacity: 1.0 },
          { id: "bed_mat", name: "Soft Mattress", type: "cube", material: "matte", color: "#eceff1", position: [0, 0.5, 0.5], rotation: [0, 0, 0], scale: [2.3, 0.35, 3.0], opacity: 1.0 },
          { id: "pillow_1", name: "Comfy Pillow Left", type: "cube", material: "matte", color: "#cfd8dc", position: [-0.6, 0.72, -0.6], rotation: [0.1, 0, 0], scale: [0.7, 0.15, 0.45], opacity: 1.0 },
          { id: "pillow_2", name: "Comfy Pillow Right", type: "cube", material: "matte", color: "#cfd8dc", position: [0.6, 0.72, -0.6], rotation: [0.1, 0, 0], scale: [0.7, 0.15, 0.45], opacity: 1.0 },
          { id: "stand_l", name: "Bedside Drawer Left", type: "cube", material: "wood", color: "#4e342e", position: [-1.8, 0.35, -0.8], rotation: [0, 0, 0], scale: [0.7, 0.7, 0.7], opacity: 1.0 },
          { id: "lamp", name: "Reading Lamp Glow", type: "cylinder", material: "neon", color: "#f59e0b", position: [-1.8, 0.8, -0.8], rotation: [0, 0, 0], scale: [0.15, 0.3, 0.15], opacity: 1.0 }
        ]
      },
      space: {
        skybox: "starfield",
        objects: [
          { id: "reactor", name: "Fusion Core Reactor", type: "cylinder", material: "metal", color: "#374151", position: [0, 1.2, 0], rotation: [0, 0, 0], scale: [1.8, 2.4, 1.8], opacity: 1.0 },
          { id: "glow_ring_1", name: "Visualizer Ring A", type: "torus", material: "neon", color: "#06b6d4", position: [0, 2.1, 0], rotation: [Math.PI / 2, 0, 0], scale: [1.1, 0.12, 1.1], opacity: 1.0 },
          { id: "glow_ring_2", name: "Visualizer Ring B", type: "torus", material: "neon", color: "#8b5cf6", position: [0, 0.3, 0], rotation: [Math.PI / 2, 0, 0], scale: [1.1, 0.12, 1.1], opacity: 1.0 },
          { id: "capsule_1", name: "Fuel Pod Alpha", type: "cylinder", material: "glass", color: "#10b981", position: [-2.2, 0.8, -1.8], rotation: [0, 0, 0], scale: [0.5, 1.6, 0.5], opacity: 0.85 },
          { id: "capsule_2", name: "Fuel Pod Beta", type: "cylinder", material: "glass", color: "#10b981", position: [2.2, 0.8, -1.8], rotation: [0, 0, 0], scale: [0.5, 1.6, 0.5], opacity: 0.85 },
          { id: "solar_bar_l", name: "Wing Support Left", type: "cube", material: "metal", color: "#1f2937", position: [-3.8, 1.2, 0], rotation: [0, 0.1, 0.1], scale: [2.4, 0.12, 0.35], opacity: 1.0 },
          { id: "solar_bar_r", name: "Wing Support Right", type: "cube", material: "metal", color: "#1f2937", position: [3.8, 1.2, 0], rotation: [0, -0.1, -0.1], scale: [2.4, 0.12, 0.35], opacity: 1.0 },
          { id: "solar_l", name: "Solar Cells Left", type: "plane", material: "metal", color: "#1e1b4b", position: [-5.2, 1.2, 0], rotation: [0, 0, Math.PI / 2], scale: [1.8, 3.2, 1], opacity: 1.0 },
          { id: "solar_r", name: "Solar Cells Right", type: "plane", material: "metal", color: "#1e1b4b", position: [5.2, 1.2, 0], rotation: [0, 0, Math.PI / 2], scale: [1.8, 3.2, 1], opacity: 1.0 }
        ]
      }
    };
    return presets[type] || presets.gaming;
  }
};

export default worldBuilderService;
