import OpenAI from "openai";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

// Debug Line (Bahut Important)
console.log("=== AI Provider Debug ===");
console.log("OpenAI Key Loaded:", process.env.OPENAI_API_KEY ? "✅ YES" : "❌ NO");
console.log("Gemini Key Loaded:", process.env.GEMINI_API_KEY ? "✅ YES" : "❌ NO");
console.log("=========================");

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "dummy_key",
});

const generateGeminiContent = async (prompt) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("Gemini API key is not configured.");
    }
    // Using gemini-2.5-flash as it is fast and has a free tier
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    
    try {
        const response = await axios.post(url, {
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            systemInstruction: {
                parts: [{
                    text: "You are PulseAI, a premium and friendly AI Assistant created for the MarketAI platform. Always identify yourself as PulseAI. When asked about your name, who created you, or your identity, clearly reply that you are PulseAI."
                }]
            }
        }, {
            headers: {
                "Content-Type": "application/json"
            }
        });
        
        return response.data.candidates[0].content.parts[0].text;
    } catch (error) {
        const apiErrorMsg = error.response?.data?.error?.message || error.message;
        throw new Error(`Gemini API Error: ${apiErrorMsg}`);
    }
};

const generateContent = async (toolType, input) => {
    let prompt = "";

    switch (toolType) {
        case "chat":
            prompt = input;
            break;
        case "description":
            prompt = `Write 3 different attractive and professional product descriptions for "${input}". Make it engaging and suitable for e-commerce.`;
            break;
        case "caption":
            prompt = `Generate 8 engaging Instagram captions with emojis for "${input}". Make them catchy and social media friendly.`;
            break;
        case "seo":
            prompt = `Write an SEO optimized title (under 60 characters) and meta description (under 160 characters) for "${input}".`;
            break;
        case "adcopy":
            prompt = `Write 5 high-converting Facebook and Google ad copies for "${input}". Focus on benefits and call to action.`;
            break;
        case "hashtag":
            prompt = `Generate 15 relevant and trending hashtags for "${input}".`;
            break;
        case "email":
            prompt = `Write a professional marketing email sequence (3 emails) for promoting "${input}".`;
            break;
        default:
            prompt = `Write marketing content for "${input}"`;
    }

    // Try Gemini first if the key is available
    if (process.env.GEMINI_API_KEY) {
        try {
            console.log("Attempting generation using Gemini...");
            const output = await generateGeminiContent(prompt);
            return output;
        } catch (geminiError) {
            console.error("Gemini Generation Error:", geminiError.message);
        }
    }

    try {
        console.log("Attempting generation using OpenAI...");
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are PulseAI, a premium and friendly AI Assistant created for the MarketAI platform. Always identify yourself as PulseAI. When asked about your name, who created you, or your identity, clearly reply that you are PulseAI." },
                { role: "user", content: prompt }
            ],
            temperature: 0.85,
            max_tokens: 800,
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error("OpenAI API Error:", error.message);
        throw new Error("Failed to generate AI content. If you are facing OpenAI quota limit issues (429), please add GEMINI_API_KEY to your backend .env file to use Google Gemini's free tier!");
    }
};

export { generateContent };