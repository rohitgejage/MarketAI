import express from "express";
import { protect } from "../middleware/auth.js";
import { adminAuth } from "../middleware/adminAuth.js";
import { getAllUsers, getDashboardStats, getAllGenerations } from "../controllers/adminController.js";

const router = express.Router();

router.use(protect);
router.use(adminAuth);

router.get("/users", getAllUsers);
router.get("/dashboard", getDashboardStats);
router.get("/generations", getAllGenerations);

export default router;