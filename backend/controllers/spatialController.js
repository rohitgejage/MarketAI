// backend/controllers/spatialController.js
import { dbService } from "../utils/dbService.js";
import openaiSpatialService from "../services/openaiSpatialService.js";

/**
 * Controller to handle AI Spatial 3D synthesis requests.
 */
export const assemble3DScene = async (req, res) => {
  const { prompt = "sci-fi room", mode = "scene" } = req.body;
  const userId = req.user._id;

  try {
    // Validate user credits
    const user = await dbService.findUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Cognitive identity profile not found"
      });
    }

    if (user.credits <= 0) {
      return res.status(400).json({
        success: false,
        message: "Spatial World Builder requires credits. Please upgrade your workspace subscription."
      });
    }

    // Generate the procedural scene array
    const compiledScene = await openaiSpatialService.generateSpatialScene(prompt, mode);

    // Save generation records
    const generation = await dbService.createGeneration({
      user: userId,
      toolType: "Spatial 3D Studio",
      input: `Mode: ${mode}. Prompt: "${prompt}"`,
      output: JSON.stringify(compiledScene),
      creditsUsed: 1
    });

    // Deduct 1 credit
    user.credits -= 1;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        scene: compiledScene,
        id: generation._id,
        creditsRemaining: user.credits
      }
    });

  } catch (error) {
    console.error("Spatial AI controller failed:", error);
    res.status(500).json({
      success: false,
      message: "Spatial 3D Studio engine failed to compile visual coordinates",
      error: error.message
    });
  }
};

/**
 * Endpoint to analyze camera feed and convert detected environment into 3D scene (Vision-to-3D).
 */
export const convertVisionTo3D = async (req, res) => {
  const { objects = [], sceneSummary = "" } = req.body;
  const userId = req.user._id;

  try {
    const user = await dbService.findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.credits <= 0) {
      return res.status(400).json({ success: false, message: "Insufficient credits" });
    }

    // Use OpenAI to translate raw object labels into a structural room placement map
    const prompt = `Convert raw webcam labels into a structured 3D spatial room. Found labels: ${objects.join(", ") || "None"}. Visual summary: "${sceneSummary}". Placement layout required.`;
    const compiledScene = await openaiSpatialService.generateSpatialScene(prompt, "interior");

    // Save generation logs
    const generation = await dbService.createGeneration({
      user: userId,
      toolType: "Vision-to-3D",
      input: `Vision targets: ${objects.join(", ")}`,
      output: JSON.stringify(compiledScene),
      creditsUsed: 1
    });

    user.credits -= 1;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        scene: compiledScene,
        creditsRemaining: user.credits
      }
    });

  } catch (error) {
    console.error("Vision-to-3D controller failure:", error);
    res.status(500).json({
      success: false,
      message: "Vision-to-3D compiler failed to map scene",
      error: error.message
    });
  }
};

export default {
  assemble3DScene,
  convertVisionTo3D
};
