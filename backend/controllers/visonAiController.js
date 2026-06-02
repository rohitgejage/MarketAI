// backend/controllers/visonAiController.js
import { dbService } from "../utils/dbService.js";
import visionAiOpenService from "../services/visonAiOpenService.js";

/**
 * Controller to manage visual analysis pipelines.
 */
export const analyzeVisionScene = async (req, res) => {
  console.log("🔥 Vision API Hit");
  console.log("User:", req.user);
  console.log("Body:", req.body);
  const {
    objects = [],
    facesCount = 0,
    ocrText = "",
    sceneSummary = "",
  } = req.body;
  const userId = req.user._id;

  try {
    // Verify user profile and credit validity
    const user = await dbService.findUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Cognitive identity profile not found",
      });
    }

    if (user.credits <= 0) {
      return res.status(400).json({
        success: false,
        message:
          "Vision cortex requires credits. Please upgrade your workspace subscription.",
      });
    }

    // Call OpenAI Cognitive Synthesis
    const reply = await visionAiOpenService.synthesizeVisualScene({
      objects,
      facesCount,
      ocrText,
      sceneSummary,
    });

    // Save generation records for workspace logs
    const generation = await dbService.createGeneration({
      user: userId,
      toolType: "Vision AI",
      input: `Scene summary: "${sceneSummary}". Text found: "${ocrText.substring(0, 100)}${ocrText.length > 100 ? "..." : ""}"`,
      output: reply,
      creditsUsed: 1,
    });

    // Deduct 1 credit
    user.credits -= 1;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        reply,
        id: generation._id,
        creditsRemaining: user.credits,
      },
    });
  } catch (error) {
    console.error("Vision AI controller failed:", error);
    res.status(500).json({
      success: false,
      message: "Vision AI system failed to synthesize current stream",
      error: error.message,
    });
  }
};

export default {
  analyzeVisionScene,
};
