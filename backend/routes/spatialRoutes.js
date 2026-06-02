// backend/routes/spatialRoutes.js
import express from "express";
import { assemble3DScene, convertVisionTo3D } from "../controllers/spatialController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Secure all 3D Studio endpoints with standard JWT verification
router.use(protect);

// POST /api/spatial/generate - Procedural scene assembly
router.post("/generate", assemble3DScene);

// POST /api/spatial/vision-to-3d - Convert webcam tags to 3D room
router.post("/vision-to-3d", convertVisionTo3D);

export default router;
