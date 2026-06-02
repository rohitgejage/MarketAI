// backend/services/openaiSpatialService.js
import { OpenAI } from "openai";
import dotenv from "dotenv";

dotenv.config();

/**
 * Service to translate text descriptions into structured procedural 3D coordinate scene maps.
 */
export const openaiSpatialService = {
  /**
   * Generates a structural 3D assembly schematic from a design prompt using OpenAI.
   * @param {string} prompt - Describe the scene (e.g., "cyberpunk street", "retro workspace").
   * @param {string} mode - "model" | "scene" | "interior" | "world"
   * @returns {Promise<Object>} Assembled primitives model configuration JSON.
   */
  generateSpatialScene: async (prompt, mode = "scene") => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === "dummy_key") {
      throw new Error("OpenAI credentials are missing from backend server environment");
    }

    try {
      const openai = new OpenAI({ apiKey });
      
      const systemInstruction = `
You are the AI World Builder for the Spatial 3D Creation Studio. 
Your task is to translate natural language prompts into structured 3D scene files represented as clean JSON.
The 3D coordinates system is centered at [0, 0, 0] with positive Y extending upwards. The ground plane is Y = 0.

Supported Geometries ("type"):
- "cube": desks, monitors, walls, buildings, floor tiles, laptop panels.
- "sphere": planets, light globes, spherical decorations.
- "cylinder": column pillars, furniture legs, canisters, pipes.
- "cone": roof cones, trees, warning beacons.
- "torus": hover rings, sci-fi gears, wheels.
- "plane": floor bases, road surfaces, walls.

Supported Materials ("material"):
- "neon": highly emissive surface with glowing color.
- "metal": highly reflective metallic industrial surface.
- "wood": textured warm architectural material properties.
- "glass": transparent, shiny refracting surface.
- "matte": clear plastic or clean structural material.

Your output MUST be a valid JSON object matching this schema exactly:
{
  "skybox": "sunset" | "starfield" | "nebula" | "cyberpunk" | "daylight",
  "lights": [
    {
      "type": "point" | "spot",
      "color": "#HEX",
      "intensity": 1.5,
      "position": [x, y, z]
    }
  ],
  "objects": [
    {
      "id": "unique-alphanumeric-id",
      "name": "readable_label_description",
      "type": "cube" | "sphere" | "cylinder" | "cone" | "torus" | "plane",
      "material": "neon" | "metal" | "wood" | "glass" | "matte",
      "color": "#HEX",
      "emissiveColor": "#HEX",
      "emissiveIntensity": 0.0,
      "position": [x, y, z],
      "rotation": [x, y, z],
      "scale": [x, y, z],
      "opacity": 1.0
    }
  ]
}

Procedural Directives:
1. Lay out items sensibly. For example, in "bedroom": desk goes on the floor (y=0.5), monitor goes on the desk (y=1.2).
2. For "cyberpunk city": create 10-15 high buildings (scale=[1.5, 8+rand, 1.5], positions scattered) colored grey/dark, interspersed with vibrant neon strips (scale=[0.1, 8, 0.1], material="neon", color="#ff007f" or "#00ffff").
3. For "interior designer": create walls, a floor base, and well-positioned desk, chair, monitor, speakers, and ambient lighting.
4. Keep the count of objects between 8 and 25 to ensure immediate real-time rendering. Always return valid JSON. Do not include markdown code block formatting in your response.
`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: `Generate a 3D procedural layout map for the prompt: "${prompt}" in mode: "${mode}".` }
        ],
        temperature: 0.7,
        max_tokens: 1500,
        response_format: { type: "json_object" }
      });

      const parsedScene = JSON.parse(response.choices[0].message.content);
      return parsedScene;
    } catch (error) {
      console.error("OpenAI Spatial Scene Generator Error:", error);
      throw new Error(`Procedural Scene Compilation Failed: ${error.message}`);
    }
  }
};

export default openaiSpatialService;
