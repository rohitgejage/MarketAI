import User from "../models/User.js";

const adminAuth = async (req, res, next) => {
    try {
        // `protect` middleware already req.user set kar chuka hota hai
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Not authorized"
            });
        }

        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access only"
            });
        }

        next();
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

export { adminAuth };