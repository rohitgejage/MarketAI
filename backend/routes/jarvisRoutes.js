import express from "express";
import {
    processJarvisCommand,
    getUserTasks,
    createManualTask,
    deleteManualTask,
    getUserMemories,
    deleteManualMemory
} from "../controllers/jarvisController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// All routes are protected by JWT authentication
router.use(protect);

router.post("/process", processJarvisCommand);
router.get("/tasks", getUserTasks);
router.post("/tasks", createManualTask);
router.delete("/tasks/:id", deleteManualTask);
router.get("/memories", getUserMemories);
router.delete("/memories/:id", deleteManualMemory);

export default router;
