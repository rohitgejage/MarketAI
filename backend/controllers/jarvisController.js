import axios from "axios";
import { dbService } from "../utils/dbService.js";
import dotenv from "dotenv";

dotenv.config();

// Predefined safe URLs for commands
const SAFE_SITES = {
    youtube: "https://www.youtube.com",
    google: "https://www.google.com",
    instagram: "https://www.instagram.com",
    spotify: "https://open.spotify.com",
    whatsapp: "https://web.whatsapp.com",
    gmail: "https://mail.google.com",
    camera: "camera" // Handled by frontend to request camera permission
};

// Weather code translator
const getWeatherDescription = (code) => {
    if (code === 0) return "Clear Sky";
    if (code >= 1 && code <= 3) return "Partly Cloudy / Clear";
    if (code === 45 || code === 48) return "Foggy";
    if (code >= 51 && code <= 57) return "Drizzle Rain";
    if (code >= 61 && code <= 67) return "Raining";
    if (code >= 71 && code <= 77) return "Snowy";
    if (code >= 80 && code <= 82) return "Rain Showers";
    if (code >= 95 && code <= 99) return "Thunderstorm";
    return "Overcast / Variable";
};

// Geocoding helper (Open-Meteo - Free, No Key Required)
const geocodeCity = async (cityName) => {
    try {
        const response = await axios.get(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
        );
        if (response.data?.results?.length > 0) {
            const result = response.data.results[0];
            return {
                lat: result.latitude,
                lon: result.longitude,
                name: result.name
            };
        }
    } catch (error) {
        console.error("Geocoding error:", error.message);
    }
    return null;
};

// Weather helper (Open-Meteo - Free, No Key Required)
const fetchWeather = async (lat, lon) => {
    try {
        const response = await axios.get(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`
        );
        if (response.data?.current) {
            const current = response.data.current;
            return {
                temp: Math.round(current.temperature_2m),
                humidity: current.relative_humidity_2m,
                description: getWeatherDescription(current.weather_code),
                wind: current.wind_speed_10m
            };
        }
    } catch (error) {
        console.error("Weather fetch error:", error.message);
    }
    return null;
};

// Safe command validation layer
const isHarmfulCommand = (text) => {
    const dangerousKeywords = [
        "rm -rf", "format", "del /s", "del /f", "shutdown", "drop database", 
        "drop table", "uninstall", "sudo ", "mkfs", "dd if=", "rmdir /s",
        "system32", "chmod ", "chown ", "attrib ", "powershell -command",
        "cmd.exe", "reg delete", "kill -9", "pkill"
    ];
    
    const lowerText = text.toLowerCase();
    return dangerousKeywords.some(keyword => lowerText.includes(keyword));
};

// Call LLM parser
const callAIIntentParser = async (prompt, systemInstruction) => {
    const geminiKey = process.env.GEMINI_API_KEY;
    const openAIKey = process.env.OPENAI_API_KEY;
    
    // Try Gemini First
    if (geminiKey) {
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
            const response = await axios.post(url, {
                contents: [{
                    parts: [{ text: prompt }]
                }],
                systemInstruction: {
                    parts: [{ text: systemInstruction }]
                },
                generationConfig: {
                    responseMimeType: "application/json",
                    temperature: 0.5,
                    maxOutputTokens: 500
                }
            }, {
                headers: { "Content-Type": "application/json" }
            });
            
            const jsonText = response.data.candidates[0].content.parts[0].text;
            return JSON.parse(jsonText);
        } catch (error) {
            console.error("Gemini PulseAi Parse Error:", error.message);
        }
    }

    // Fallback to OpenAI
    if (openAIKey && openAIKey !== "dummy_key") {
        try {
            const openaiClient = new (await import("openai")).OpenAI({ apiKey: openAIKey });
            const response = await openaiClient.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: systemInstruction },
                    { role: "user", content: prompt }
                ],
                temperature: 0.5,
                max_tokens: 500,
                response_format: { type: "json_object" }
            });
            
            return JSON.parse(response.choices[0].message.content);
        } catch (error) {
            console.error("OpenAI PulseAi Parse Error:", error.message);
        }
    }

    // Ultimate fallback if APIs are offline
    return {
        reply: "I am having trouble connecting to my cognitive systems. Please verify your API keys.",
        intent: "chat",
        language: "en",
        parameters: null
    };
};

// Main process endpoint controller
const processJarvisCommand = async (req, res) => {
    const { prompt, chatHistory, latitude, longitude } = req.body;
    const userId = req.user._id;

    // 1. Safety Check Validation Layer
    if (isHarmfulCommand(prompt)) {
        return res.status(200).json({
            success: true,
            data: {
                reply: "Access denied. For security reasons, I am strictly prohibited from executing system-level terminal operations, formatting drives, deleting local files, or modifying configuration settings.",
                intent: "security_block",
                language: "en",
                parameters: null,
                tasks: [],
                memories: []
            }
        });
    }

    try {
        // 2. Fetch User Tasks and Memory context
        const dbTasks = await dbService.findTasks({ user: userId, isDeleted: false });
        const dbMemories = await dbService.findMemories({ user: userId });

        const tasksContext = dbTasks.map(t => 
            `- [${t.type}] "${t.title}" (status: ${t.status}, ID: ${t._id}, createdAt: ${t.createdAt})`
        ).join("\n") || "No tasks recorded yet.";

        const memoriesContext = dbMemories.map(m => 
            `- [${m.category}] "${m.content}"${m.date ? ` (Target Date: ${m.date})` : ""} (ID: ${m._id})`
        ).join("\n") || "No personal memory facts/routines recorded yet.";

        // Current Date/Time context
        const localTime = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
        const localDate = new Date().toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        
        // 3. Define System Instructions for PulseAi Behavior
        const systemInstruction = `
You are PulseAi, a premium, friendly, highly intelligent and futuristic AI personal assistant (like a next-generation voice interface).
You understand English, Hindi, Marathi, and Hinglish. 
CRITICAL: You MUST respond in the EXACT same language, script, and tone the user initiates (e.g., if they speak Hindi/Hinglish, reply in Hindi/Hinglish. If they speak Marathi, reply in Marathi. If they speak English, reply in English).

Current State Context:
- Current Time: ${localTime}
- Current Date: ${localDate}
- User's Recorded Tasks, Goals, and Routines:
${tasksContext}

- User's Personal Memories, Long-Term Memory (routines, facts, future plans, reminders, unfinished notes):
${memoriesContext}

Your output must be a valid JSON object matching this schema:
{
  "reply": "Your conversational natural response to the user. Speak naturally, motivate them, and address them respectfully. Keep replies relatively concise but extremely helpful, premium, and friendly.",
  "intent": "chat" | "add_task" | "complete_task" | "delete_task" | "show_tasks" | "open_website" | "play_song" | "call_person" | "get_weather" | "add_memory" | "delete_memory" | "show_memories",
  "language": "en" | "hi" | "mr" | "hinglish",
  "parameters": {
     "taskTitle": "The title of the task/goal/reminder to add, complete or delete",
     "taskType": "task" | "goal" | "reminder" | "routine",
     "targetTaskId": "The database ID of the task if user refers to a specific one",
     "websiteName": "Name of website (Google, YouTube, Instagram, Spotify, WhatsApp, Camera, Gmail)",
     "url": "Website URL if user wants to open one",
     "songName": "Name of the song or artist to play",
     "personName": "Name of the contact to call",
     "location": "City name for weather lookup if mentioned",
     "memoryContent": "The fact/routine/plan/reminder content to store in long-term memory",
     "memoryCategory": "routine" | "fact" | "plan" | "reminder" | "profile",
     "memoryDate": "ISO date string if user mentions a date for the memory/plan/reminder",
     "targetMemoryId": "The database ID of the memory if user wants to delete a specific memory"
  }
}

Guidelines for Intents:
1. "add_task": When user wants to create/add/remember a task, goal, reminder, meeting, routine or deadline. Extract the taskTitle and set taskType.
2. "complete_task": When user says they completed, finished, or did a task/goal. Identify the title or targetTaskId.
3. "delete_task": When user asks to delete/remove a task. Identify the title or targetTaskId.
4. "show_tasks": When user asks "what are my plans today?", "what did I not finish yesterday?", "what is my main goal?", "what are my incomplete tasks?", "what should I focus on?", etc.
5. "add_memory": When user wants you to remember a fact, routine, plan, or alert (e.g., "Remember that my daily routine starts with jogging at 6 AM", "Remember that my travel plan is to visit Delhi next week", "My main goal this month is to design UI", "Remember my friend's birthday is on Oct 5"). Extract memoryContent and set memoryCategory.
6. "delete_memory": When user wants to forget or delete something you remembered. Identify targetMemoryId.
7. "show_memories": When user asks "what is my daily routine?", "what do you know about my future plans?", etc.
8. "open_website": When user says "Open YouTube", "Open Spotify", etc. Match and supply the correct parameters.
9. "play_song": When user says "Play Arijit Singh" or "Play Believer song".
10. "call_person": When user says "Call Mom" or "Call Rahul".
11. "get_weather": When user asks about weather, temperature, rain forecast. Extract location if mentioned.
12. "chat": For general conversations, general knowledge, explanations (e.g., "What is blockchain?"), or general greeting.

Rules for planning queries (show_tasks, show_memories):
- Answer accurately based on the tasks and memories listed in the Context above.
- Identify unfinished/incomplete work by scanning the tasks where status is "pending".
- Address yesterday's plans by looking at timestamps or items marked as routine/goals.
- Keep the tone intelligent, friendly, and motivational like a true personal AI assistant.
`;

        // 4. Call AI Intent Parser
        const aiResponse = await callAIIntentParser(prompt, systemInstruction);
        console.log("PulseAi Parsed Intent:", aiResponse);

        let parsedIntent = aiResponse.intent || "chat";
        let parameters = aiResponse.parameters || {};
        let reply = aiResponse.reply || "";
        let language = aiResponse.language || "en";

        // 5. Execute Backend Logic Based on Detected Intent
        
        // --- ADD TASK ---
        if (parsedIntent === "add_task" && parameters.taskTitle) {
            const newTask = await dbService.createTask({
                user: userId,
                title: parameters.taskTitle,
                type: parameters.taskType || "task"
            });
            console.log("Created Task:", newTask._id);
        }
        
        // --- COMPLETE TASK ---
        else if (parsedIntent === "complete_task") {
            let taskFound = null;
            if (parameters.targetTaskId) {
                taskFound = await dbService.updateTask(
                    { _id: parameters.targetTaskId, user: userId },
                    { status: "completed" }
                );
            } else if (parameters.taskTitle) {
                // Find matching pending task
                taskFound = await dbService.updateTask(
                    { user: userId, title: new RegExp(parameters.taskTitle, "i"), status: "pending", isDeleted: false },
                    { status: "completed" }
                );
            }
            console.log("Completed Task:", taskFound?._id);
        }

        // --- DELETE TASK ---
        else if (parsedIntent === "delete_task") {
            let deletedTask = null;
            if (parameters.targetTaskId) {
                deletedTask = await dbService.updateTask(
                    { _id: parameters.targetTaskId, user: userId },
                    { isDeleted: true }
                );
            } else if (parameters.taskTitle) {
                deletedTask = await dbService.updateTask(
                    { user: userId, title: new RegExp(parameters.taskTitle, "i"), isDeleted: false },
                    { isDeleted: true }
                );
            }
            console.log("Deleted Task:", deletedTask?._id);
        }

        // --- ADD MEMORY ---
        else if (parsedIntent === "add_memory" && parameters.memoryContent) {
            const newMem = await dbService.createMemory({
                user: userId,
                category: parameters.memoryCategory || "fact",
                content: parameters.memoryContent,
                date: parameters.memoryDate ? new Date(parameters.memoryDate) : null
            });
            console.log("Saved Memory:", newMem._id);
        }

        // --- DELETE MEMORY ---
        else if (parsedIntent === "delete_memory" && parameters.targetMemoryId) {
            await dbService.deleteMemory(parameters.targetMemoryId, userId);
            console.log("Deleted Memory:", parameters.targetMemoryId);
        }

        // --- WEATHER LOOKUP ---
        else if (parsedIntent === "get_weather") {
            let weatherData = null;
            let city = parameters.location;

            if (city) {
                const geo = await geocodeCity(city);
                if (geo) {
                    weatherData = await fetchWeather(geo.lat, geo.lon);
                    weatherData = { ...weatherData, city: geo.name };
                }
            } else if (latitude && longitude) {
                weatherData = await fetchWeather(latitude, longitude);
                weatherData = { ...weatherData, city: "your location" };
            }

            if (weatherData) {
                const weatherContextPrompt = `
Generate a short, friendly weather update based on this data:
City/Location: ${weatherData.city}
Temperature: ${weatherData.temp}°C
Condition: ${weatherData.description}
Humidity: ${weatherData.humidity}%
Wind Speed: ${weatherData.wind} km/h
Language: Respond in the same language/script the user used for their prompt ("${prompt}").
`;
                const finalWeatherReply = await callAIIntentParser(weatherContextPrompt, "You are PulseAi. Provide a short, direct weather statement matching the user language. Return it in JSON format { \"reply\": \"Your weather text here\", \"language\": \"hi\" | \"mr\" | \"en\" | \"hinglish\" }");
                reply = finalWeatherReply.reply || `The weather in ${weatherData.city} is currently ${weatherData.temp}°C and ${weatherData.description}.`;
                language = finalWeatherReply.language || language;
                parameters.weather = weatherData;
            } else {
                reply = "I couldn't fetch the weather information at the moment. Please make sure location access is enabled or specify a city name.";
            }
        }

        // --- WEBSITE HANDLERS (URL Mapping for Security) ---
        else if (parsedIntent === "open_website") {
            const name = parameters.websiteName?.toLowerCase();
            if (name && SAFE_SITES[name]) {
                parameters.url = SAFE_SITES[name];
            } else {
                const query = parameters.websiteName || parameters.url || "";
                if (query.startsWith("http")) {
                    parameters.url = query;
                } else {
                    parameters.url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
                }
            }
        }

        // 6. Fetch Updated Lists to Send Back
        const updatedTasks = await dbService.findTasks({ user: userId, isDeleted: false });
        const updatedMemories = await dbService.findMemories({ user: userId });

        // Deduct 1 credit for AI interaction
        const userObj = await dbService.findUserById(userId);
        if (userObj && userObj.credits > 0) {
            userObj.credits -= 1;
            await userObj.save();
        }

        res.status(200).json({
            success: true,
            data: {
                reply,
                intent: parsedIntent,
                language,
                parameters,
                tasks: updatedTasks,
                memories: updatedMemories,
                creditsRemaining: userObj?.credits || 0
            }
        });

    } catch (error) {
        console.error("PulseAi Controller Error:", error);
        res.status(500).json({
            success: false,
            message: "PulseAi system failed to process the request",
            error: error.message
        });
    }
};

// Direct CRUD routes
const getUserTasks = async (req, res) => {
    try {
        const tasks = await dbService.findTasks({ user: req.user._id, isDeleted: false });
        res.status(200).json({ success: true, tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const createManualTask = async (req, res) => {
    const { title, type, dueDate } = req.body;
    try {
        const task = await dbService.createTask({
            user: req.user._id,
            title,
            type: type || "task",
            dueDate: dueDate || null
        });
        res.status(201).json({ success: true, task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteManualTask = async (req, res) => {
    const { id } = req.params;
    try {
        await dbService.deleteTask(id, req.user._id);
        res.status(200).json({ success: true, message: "Task deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getUserMemories = async (req, res) => {
    try {
        const memories = await dbService.findMemories({ user: req.user._id });
        res.status(200).json({ success: true, memories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteManualMemory = async (req, res) => {
    const { id } = req.params;
    try {
        await dbService.deleteMemory(id, req.user._id);
        res.status(200).json({ success: true, message: "Memory deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export {
    processJarvisCommand,
    getUserTasks,
    createManualTask,
    deleteManualTask,
    getUserMemories,
    deleteManualMemory
};
