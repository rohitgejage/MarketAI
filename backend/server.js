import dns from "dns";
// Override DNS servers to use Google DNS for resolving MongoDB Atlas SRV records
try {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
} catch (e) {
    console.warn("⚠️ Failed to set Google DNS servers:", e.message);
}

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import jarvisRoutes from "./routes/jarvisRoutes.js";
import visionAiRoutes from "./routes/visionAiRoutes.js";

dotenv.config();

const app = express();

// CORS Configuration
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/jarvis", jarvisRoutes);
app.use("/api/vision", visionAiRoutes);

// Test Route
app.get("/", (req, res) => {
    res.send("🚀 MarketAI Backend is Running Successfully!");
});

// Connect Database
connectDB();

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});