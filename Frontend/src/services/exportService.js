// Frontend/src/services/exportService.js

/**
 * Service to export 3D scenes from the workspace canvas into standard exchange formats.
 */
export const exportService = {
  /**
   * Exports the Three.js scene to GLTF/GLB format using Three's official GLTFExporter.
   * @param {Object} threeSceneInstance - The active Three.js Scene object.
   * @param {string} format - "gltf" | "glb"
   */
  exportToGLTF: async (threeSceneInstance, format = "gltf") => {
    if (!threeSceneInstance) {
      console.warn("Exporter requested but active canvas scene is undefined");
      return;
    }

    try {
      // Dynamically import the GLTFExporter from Three examples
      const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
      const exporter = new GLTFExporter();

      const options = {
        binary: format === "glb",
        animations: [],
        truncateDrawRange: true
      };

      exporter.parse(
        threeSceneInstance,
        (result) => {
          if (format === "glb") {
            // GLB binary buffer download
            const blob = new Blob([result], { type: 'application/octet-stream' });
            exportService.triggerFileDownload(blob, `spatial_scene_${Date.now()}.glb`);
          } else {
            // GLTF JSON string download
            const output = JSON.stringify(result, null, 2);
            const blob = new Blob([output], { type: 'application/json' });
            exportService.triggerFileDownload(blob, `spatial_scene_${Date.now()}.gltf`);
          }
        },
        (error) => {
          console.error("GLTFExporter parsing error occurred:", error);
        },
        options
      );
    } catch (err) {
      console.error("Failed to load GLTFExporter:", err);
      alert("Could not load Three.js Exporter modules. Please retry.");
    }
  },

  /**
   * Generates and downloads a standard Wavefront OBJ file for the current procedural objects array.
   */
  exportToOBJ: (objects) => {
    if (!objects || objects.length === 0) {
      alert("Workspace is empty. Add objects before exporting.");
      return;
    }

    try {
      let objText = "# Spatial 3D Creation Studio - Wavefront OBJ Export\n";
      objText += `# Exported at: ${new Date().toISOString()}\n\n`;

      let vertexOffset = 1;

      objects.forEach((obj, idx) => {
        objText += `o Object_${obj.id || idx}_${obj.type}\n`;
        
        const [px, py, pz] = obj.position;
        const [sx, sy, sz] = obj.scale;
        
        // Simple bounding box representation for the OBJ primitives
        const vertices = [
          [px - sx/2, py - sy/2, pz - sz/2],
          [px + sx/2, py - sy/2, pz - sz/2],
          [px + sx/2, py + sy/2, pz - sz/2],
          [px - sx/2, py + sy/2, pz - sz/2],
          [px - sx/2, py - sy/2, pz + sz/2],
          [px + sx/2, py - sy/2, pz + sz/2],
          [px + sx/2, py + sy/2, pz + sz/2],
          [px - sx/2, py + sy/2, pz + sz/2]
        ];

        // Write vertices
        vertices.forEach(v => {
          objText += `v ${v[0].toFixed(4)} ${v[1].toFixed(4)} ${v[2].toFixed(4)}\n`;
        });

        // Write faces (standard 6-sided cube index mapping)
        const faces = [
          [1, 2, 3, 4], // Back
          [5, 8, 7, 6], // Front
          [1, 5, 6, 2], // Bottom
          [4, 3, 7, 8], // Top
          [1, 4, 8, 5], // Left
          [2, 6, 7, 3]  // Right
        ];

        faces.forEach(f => {
          objText += `f ${f[0] + vertexOffset - 1} ${f[1] + vertexOffset - 1} ${f[2] + vertexOffset - 1} ${f[3] + vertexOffset - 1}\n`;
        });

        objText += "\n";
        vertexOffset += 8;
      });

      const blob = new Blob([objText], { type: 'text/plain' });
      exportService.triggerFileDownload(blob, `spatial_scene_${Date.now()}.obj`);
    } catch (error) {
      console.error("OBJ export compilation failure:", error);
    }
  },

  /**
   * Utility helper to trigger a native browser save/download dialouge for blobs.
   */
  triggerFileDownload: (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    
    // Clean up to prevent DOM leakage
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export default exportService;
