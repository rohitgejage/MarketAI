import express from "express";
import { generateAIContent, getHistory } from "../controllers/aiController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.post("/generate", generateAIContent);
router.get("/history", getHistory);

export default router;