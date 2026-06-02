import express from "express";
import { createSubscription, verifyPayment } from "../controllers/subscriptionController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.post("/create", createSubscription);
router.post("/verify", verifyPayment);

export default router;