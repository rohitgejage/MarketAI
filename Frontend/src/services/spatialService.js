// Frontend/src/services/spatialService.js
import API from '../utils/api';

/**
 * Service to manage backend communications for AI Spatial 3D generation and Vision-to-3D.
 */
export const spatialService = {
  /**
   * Triggers the procedural AI 3D Scene Assembly.
   * @param {string} prompt 
   * @param {string} mode - "scene" | "model" | "interior" | "world"
   * @returns {Promise<Object>} Assembled scene data.
   */
  generateScene: async (prompt, mode = "scene") => {
    try {
      const response = await API.post('/spatial/generate', { prompt, mode });
      return response.data;
    } catch (error) {
      console.error('Failed to generate spatial scene:', error);
      throw error.response?.data || new Error('Spatial AI engine offline');
    }
  },

  /**
   * Translates client-side webcam object tags into a complete procedural 3D room.
   * @param {Array<string>} objects 
   * @param {string} summary 
   * @returns {Promise<Object>}
   */
  convertVisionTo3D: async (objects, summary) => {
    try {
      const response = await API.post('/spatial/vision-to-3d', { objects, sceneSummary: summary });
      return response.data;
    } catch (error) {
      console.error('Failed to convert vision to 3D:', error);
      throw error.response?.data || new Error('Vision-to-3D pipeline failed');
    }
  }
};

export default spatialService;
