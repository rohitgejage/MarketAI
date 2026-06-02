// backend/routes/visionAiRoutes.js
import express from "express";
import { analyzeVisionScene } from "../controllers/visonAiController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Secure all Vision routes with protect JWT middleware
router.use(protect);

// POST /api/vision/analyze - Synthesize visual predictions via OpenAI
router.post("/analyze", analyzeVisionScene);

export default router;
