import Razorpay from "razorpay";
import crypto from "crypto";
import { dbService } from "../utils/dbService.js";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Create Subscription Order
// @route   POST /api/subscription/create
const createSubscription = async (req, res) => {
    const { plan } = req.body;
    const userId = req.user._id;

    let amount = 0;
    let duration = 30; // days

    if (plan === "monthly") {
        amount = 29900;     // 299 Rs in paise
    } else if (plan === "yearly") {
        amount = 149900;    // 1499 Rs in paise
        duration = 365;
    } else {
        return res.status(400).json({ success: false, message: "Invalid plan" });
    }

    try {
        const options = {
            amount,
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        // Save pending subscription
        await dbService.createSubscription({
            user: userId,
            razorpayOrderId: order.id,
            plan: plan,
            amount: amount / 100,
            expiryDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000)
        });

        res.status(200).json({
            success: true,
            order,
            key: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to create order",
            error: error.message
        });
    }
};

// @desc    Verify Payment & Activate Subscription
// @route   POST /api/subscription/verify
const verifyPayment = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    try {
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest("hex");

        if (expectedSignature === razorpay_signature) {
            // Payment successful
            const subscription = await dbService.findSubscription({ razorpayOrderId: razorpay_order_id });
            
            if (subscription) {
                subscription.razorpayPaymentId = razorpay_payment_id;
                subscription.status = "active";
                await subscription.save();

                // Update User
                await dbService.findUserByIdAndUpdate(subscription.user, {
                    "subscription.plan": subscription.plan,
                    "subscription.status": "active",
                    "subscription.expiryDate": subscription.expiryDate,
                    credits: 999999   // Unlimited credits for paid users
                });

                return res.status(200).json({ success: true, message: "Payment verified successfully" });
            }
        }

        res.status(400).json({ success: false, message: "Invalid signature" });

    } catch (error) {
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export { createSubscription, verifyPayment };