// Frontend/src/services/visionService.js
import API from '../utils/api';

/**
 * Service to interact with the backend Vision AI endpoints.
 */
export const visionService = {
  /**
   * Sends the client-side parsed scene metadata to the backend for intelligent OpenAI synthesis.
   * @param {Object} sceneData 
   * @param {Array} sceneData.objects - Array of detected objects with label coordinates.
   * @param {number} sceneData.facesCount - Number of faces identified.
   * @param {string} sceneData.ocrText - Any text recognized from the scene.
   * @param {string} sceneData.sceneSummary - Standard generated scene description.
   * @returns {Promise<Object>} Backend OpenAI response.
   */
  analyzeScene: async (sceneData) => {
    try {
      const response = await API.post('/vision/analyze', sceneData);
      return response.data;
    } catch (error) {
      console.error('Vision analysis service failed:', error);
      throw error.response?.data || new Error('Cognitive server offline');
    }
  }
};

export default visionService;
