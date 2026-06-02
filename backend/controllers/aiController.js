import { dbService } from "../utils/dbService.js";
import { generateContent } from "../utils/openai.js";

// @desc    Generate AI Content
// @route   POST /api/ai/generate
const generateAIContent = async (req, res) => {
    const { toolType, input } = req.body;
    const userId = req.user._id;

    try {
        // Check if user exists and has credits
        const user = await dbService.findUserById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Credits check
        if (user.credits <= 0) {
            return res.status(400).json({
                success: false,
                message: "Insufficient credits. Please upgrade your plan."
            });
        }

        // Generate content using OpenAI / Gemini fallback
        const output = await generateContent(toolType, input);

        // Save generation history
        const generation = await dbService.createGeneration({
            user: userId,
            toolType,
            input,
            output,
            creditsUsed: 1
        });

        // Deduct 1 credit
        user.credits -= 1;
        await user.save();

        res.status(200).json({
            success: true,
            data: {
                id: generation._id,
                toolType,
                input,
                output,
                creditsRemaining: user.credits
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to generate content",
            error: error.message
        });
    }
};

// @desc    Get User Generation History
// @route   GET /api/ai/history
const getHistory = async (req, res) => {
    try {
        const history = await dbService.findGenerations({ user: req.user._id });

        res.status(200).json({
            success: true,
            count: history.length,
            data: history
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch history"
        });
    }
};

export { generateAIContent, getHistory };