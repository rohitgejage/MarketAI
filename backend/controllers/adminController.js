import { dbService } from "../utils/dbService.js";

// @desc    Get All Users (Admin Only)
// @route   GET /api/admin/users
const getAllUsers = async (req, res) => {
    try {
        const users = await dbService.getAllUsers();
        
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// @desc    Get Dashboard Analytics
// @route   GET /api/admin/dashboard
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await dbService.countUsers();
        const totalGenerations = await dbService.countGenerations();
        const activeSubscriptions = await dbService.countSubscriptions({ status: "active" });
        const totalRevenue = await dbService.getSubscriptionRevenue();

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalGenerations,
                activeSubscriptions,
                totalRevenue
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard stats"
        });
    }
};

// @desc    Get All Generations (For Moderation)
// @route   GET /api/admin/generations
const getAllGenerations = async (req, res) => {
    try {
        const generations = await dbService.getAllGenerations(100);

        res.status(200).json({
            success: true,
            count: generations.length,
            data: generations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

export { getAllUsers, getDashboardStats, getAllGenerations };