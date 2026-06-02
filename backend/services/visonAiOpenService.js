// backend/services/visonAiOpenService.js
import { OpenAI } from "openai";
import dotenv from "dotenv";

dotenv.config();

/**
 * Service to process visual elements through OpenAI's cognitive modeling APIs.
 */
export const visionAiOpenService = {
  /**
   * Translates client-side vision metadata (objects, OCR text, faces) into a friendly voice response.
   * @param {Object} data
   * @param {Array<string>} data.objects - List of items seen.
   * @param {number} data.facesCount - Number of faces.
   * @param {string} data.ocrText - Any parsed texts.
   * @param {string} data.sceneSummary - Simple synthesized string of targets.
   * @returns {Promise<string>} OpenAI conversational response.
   */
  synthesizeVisualScene: async ({ objects = [], facesCount = 0, ocrText = "", sceneSummary = "" }) => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === "dummy_key") {
      throw new Error("OpenAI API configurations are missing from backend environment");
    }

    try {
      const openai = new OpenAI({ apiKey });
      
      const systemInstruction = `
You are PulseAi, a friendly, extremely intelligent, and conversational personal AI voice assistant.
The user is showcasing items to their camera feed. You are given the structured computer-vision annotations detected in real-time in their browser.

Your role:
1. Speak naturally and highly conversationally (as if you are physically looking through their lens).
2. Keep responses concise, friendly, and motivational (perfectly suited for being read out loud by text-to-speech engines).
3. Under no circumstances should you sound robotic. Use phrases like "I see a...", "Wow, that looks like a...", "Let me read that for you...".
4. If OCR text is provided, read and explain it conversationally. If the user holds a book or receipt, summarize it elegantly.
5. If faces are detected, mention it warmly.
`;

      const prompt = `
Current computer-vision predictions of my camera stream:
- Objects identified: ${objects.join(", ") || "None"}
- Count of faces: ${facesCount}
- Text extracted from OCR: "${ocrText || "None"}"
- Live stream summary: "${sceneSummary}"

Please give me an intelligent, highly friendly voice-assistant reply describing what is in front of me.
`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 300
      });

      return response.choices[0].message.content.trim();
    } catch (error) {
      console.error("OpenAI vision synthesis service error:", error);
      throw new Error(`OpenAI Synthesis Failed: ${error.message}`);
    }
  }
};

export default visionAiOpenService;
