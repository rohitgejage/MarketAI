import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.js";
import Task from "../models/Task.js";
import Generation from "../models/Generation.js";
import Subscription from "../models/Subscription.js";
import JarvisMemory from "../models/JarvisMemory.js";
import { getDbStatus } from "../config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, "../data/local_db.json");

// Ensure data folder and file exists
const initLocalDb = () => {
    try {
        const dir = path.dirname(DB_FILE);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        if (!fs.existsSync(DB_FILE)) {
            fs.writeFileSync(DB_FILE, JSON.stringify({
                users: [],
                tasks: [],
                generations: [],
                subscriptions: [],
                memories: []
            }, null, 2));
        }
    } catch (error) {
        console.error("Failed to initialize local JSON db:", error.message);
    }
};

initLocalDb();

// Read from JSON file
const readLocalDb = () => {
    initLocalDb();
    try {
        const data = fs.readFileSync(DB_FILE, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading local db file, returning empty state:", error.message);
        return { users: [], tasks: [], generations: [], subscriptions: [], memories: [] };
    }
};

// Write to JSON file
const writeLocalDb = (data) => {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
        return true;
    } catch (error) {
        console.error("Error writing to local db file:", error.message);
        return false;
    }
};

// Unique ID generator for mock entries
const generateId = () => {
    return Math.random().toString(16).substring(2, 10) + 
           Math.random().toString(16).substring(2, 10) + 
           Math.random().toString(16).substring(2, 10); // 24 hex char mock ObjectId
};

// Mock mongoose save() function for offline mode
const mockMongooseDoc = (obj, collectionName, idField = "_id") => {
    if (!obj) return null;
    
    // Check if save is already present
    if (typeof obj.save === "function") return obj;

    const doc = { ...obj };
    doc.save = async function() {
        const db = readLocalDb();
        const items = db[collectionName] || [];
        const index = items.findIndex(item => item[idField].toString() === this[idField].toString());
        
        // Strip off the save function before saving to file
        const cleanObj = { ...this };
        delete cleanObj.save;
        
        if (index !== -1) {
            items[index] = cleanObj;
        } else {
            items.push(cleanObj);
        }
        
        db[collectionName] = items;
        writeLocalDb(db);
        return mockMongooseDoc(cleanObj, collectionName, idField);
    };
    
    return doc;
};

export const dbService = {
    // --- USER CRUD ---
    findUserByEmail: async (email) => {
        if (getDbStatus()) {
            return await User.findOne({ email });
        }
        const db = readLocalDb();
        const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        return mockMongooseDoc(user, "users");
    },

    findUserById: async (id) => {
        if (getDbStatus()) {
            return await User.findById(id);
        }
        const db = readLocalDb();
        const user = db.users.find(u => u._id.toString() === id.toString());
        return mockMongooseDoc(user, "users");
    },

    createUser: async (userData) => {
        if (getDbStatus()) {
            return await User.create(userData);
        }
        const db = readLocalDb();
        const newUser = {
            _id: generateId(),
            credits: 15,
            subscription: { plan: "free", status: "active", expiryDate: null },
            avatar: "",
            role: "user",
            ...userData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        db.users.push(newUser);
        writeLocalDb(db);
        return mockMongooseDoc(newUser, "users");
    },

    findUserByIdAndUpdate: async (id, update) => {
        if (getDbStatus()) {
            return await User.findByIdAndUpdate(id, update, { new: true });
        }
        const db = readLocalDb();
        const index = db.users.findIndex(u => u._id.toString() === id.toString());
        if (index === -1) return null;
        
        const updatedUser = {
            ...db.users[index],
            ...update,
            updatedAt: new Date().toISOString()
        };
        db.users[index] = updatedUser;
        writeLocalDb(db);
        return mockMongooseDoc(updatedUser, "users");
    },

    getAllUsers: async () => {
        if (getDbStatus()) {
            return await User.find().select("-password").sort({ createdAt: -1 });
        }
        const db = readLocalDb();
        return db.users.map(u => {
            const clean = { ...u };
            delete clean.password;
            return clean;
        });
    },

    countUsers: async () => {
        if (getDbStatus()) {
            return await User.countDocuments();
        }
        return readLocalDb().users.length;
    },

    // --- TASK CRUD ---
    findTasks: async (query) => {
        const userId = query.user;
        const isDeleted = query.isDeleted !== undefined ? query.isDeleted : false;

        if (getDbStatus()) {
            return await Task.find(query).sort({ createdAt: -1 });
        }
        
        const db = readLocalDb();
        let userTasks = db.tasks.filter(t => 
            t.user.toString() === userId.toString() && 
            t.isDeleted === isDeleted
        );

        if (query.status) {
            userTasks = userTasks.filter(t => t.status === query.status);
        }

        if (query.type) {
            userTasks = userTasks.filter(t => t.type === query.type);
        }

        // Sort descending by createdAt
        userTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return userTasks.map(t => mockMongooseDoc(t, "tasks"));
    },

    createTask: async (taskData) => {
        if (getDbStatus()) {
            return await Task.create(taskData);
        }
        const db = readLocalDb();
        const newTask = {
            _id: generateId(),
            status: "pending",
            dueDate: null,
            isDeleted: false,
            type: "task",
            ...taskData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        db.tasks.push(newTask);
        writeLocalDb(db);
        return mockMongooseDoc(newTask, "tasks");
    },

    updateTask: async (query, updateData) => {
        // Specifically for regular findOneAndUpdate triggers
        if (getDbStatus()) {
            return await Task.findOneAndUpdate(query, updateData, { new: true });
        }

        const db = readLocalDb();
        
        // Find matching task
        let index = -1;
        if (query._id) {
            index = db.tasks.findIndex(t => 
                t._id.toString() === query._id.toString() && 
                t.user.toString() === query.user.toString()
            );
        } else if (query.title instanceof RegExp || (typeof query.title === "object" && query.title.source)) {
            // Regexp match
            const regex = query.title instanceof RegExp ? query.title : new RegExp(query.title.source, "i");
            index = db.tasks.findIndex(t => 
                t.user.toString() === query.user.toString() && 
                regex.test(t.title) &&
                t.status === (query.status || "pending") &&
                t.isDeleted === (query.isDeleted || false)
            );
        } else if (query.title) {
            index = db.tasks.findIndex(t => 
                t.user.toString() === query.user.toString() && 
                t.title.toLowerCase().includes(query.title.toLowerCase())
            );
        }

        if (index === -1) return null;

        const updatedTask = {
            ...db.tasks[index],
            ...updateData,
            updatedAt: new Date().toISOString()
        };
        db.tasks[index] = updatedTask;
        writeLocalDb(db);
        return mockMongooseDoc(updatedTask, "tasks");
    },

    updateTaskById: async (id, updateData) => {
        if (getDbStatus()) {
            return await Task.findByIdAndUpdate(id, updateData, { new: true });
        }
        const db = readLocalDb();
        const index = db.tasks.findIndex(t => t._id.toString() === id.toString());
        if (index === -1) return null;

        const updatedTask = {
            ...db.tasks[index],
            ...updateData,
            updatedAt: new Date().toISOString()
        };
        db.tasks[index] = updatedTask;
        writeLocalDb(db);
        return mockMongooseDoc(updatedTask, "tasks");
    },

    deleteTask: async (id, userId) => {
        if (getDbStatus()) {
            return await Task.findOneAndUpdate({ _id: id, user: userId }, { isDeleted: true }, { new: true });
        }
        return await dbService.updateTask({ _id: id, user: userId }, { isDeleted: true });
    },

    countTasks: async (query = {}) => {
        if (getDbStatus()) {
            return await Task.countDocuments(query);
        }
        const db = readLocalDb();
        let items = db.tasks;
        if (query.status) items = items.filter(t => t.status === query.status);
        return items.length;
    },

    // --- GENERATION CRUD ---
    findGenerations: async (query) => {
        const userId = query.user;
        if (getDbStatus()) {
            return await Generation.find(query).sort({ createdAt: -1 }).limit(20);
        }
        const db = readLocalDb();
        const userGens = db.generations.filter(g => g.user.toString() === userId.toString());
        userGens.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return userGens.slice(0, 20);
    },

    createGeneration: async (genData) => {
        if (getDbStatus()) {
            return await Generation.create(genData);
        }
        const db = readLocalDb();
        const newGen = {
            _id: generateId(),
            ...genData,
            createdAt: new Date().toISOString()
        };
        db.generations.push(newGen);
        writeLocalDb(db);
        return newGen;
    },

    countGenerations: async () => {
        if (getDbStatus()) {
            return await Generation.countDocuments();
        }
        return readLocalDb().generations.length;
    },

    getAllGenerations: async (limit = 100) => {
        if (getDbStatus()) {
            return await Generation.find()
                .populate("user", "name email")
                .sort({ createdAt: -1 })
                .limit(limit);
        }
        const db = readLocalDb();
        const sorted = [...db.generations].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // Mock populate user
        return sorted.slice(0, limit).map(g => {
            const userObj = db.users.find(u => u._id.toString() === g.user.toString());
            return {
                ...g,
                user: userObj ? { name: userObj.name, email: userObj.email } : { name: "Unknown", email: "unknown@marketai.com" }
            };
        });
    },

    // --- SUBSCRIPTION CRUD ---
    findSubscription: async (query) => {
        if (getDbStatus()) {
            return await Subscription.findOne(query);
        }
        const db = readLocalDb();
        let sub = null;
        if (query.razorpayOrderId) {
            sub = db.subscriptions.find(s => s.razorpayOrderId === query.razorpayOrderId);
        }
        return mockMongooseDoc(sub, "subscriptions");
    },

    createSubscription: async (subData) => {
        if (getDbStatus()) {
            return await Subscription.create(subData);
        }
        const db = readLocalDb();
        const newSub = {
            _id: generateId(),
            status: "pending",
            razorpayPaymentId: "",
            ...subData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        db.subscriptions.push(newSub);
        writeLocalDb(db);
        return mockMongooseDoc(newSub, "subscriptions");
    },

    countSubscriptions: async (query = {}) => {
        if (getDbStatus()) {
            return await Subscription.countDocuments(query);
        }
        const db = readLocalDb();
        let items = db.subscriptions;
        if (query.status) items = items.filter(s => s.status === query.status);
        return items.length;
    },

    getSubscriptionRevenue: async () => {
        if (getDbStatus()) {
            const revenue = await Subscription.aggregate([
                { $match: { status: "active" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ]);
            return revenue[0]?.total || 0;
        }
        const db = readLocalDb();
        return db.subscriptions
            .filter(s => s.status === "active")
            .reduce((sum, s) => sum + (s.amount || 0), 0);
    },

    // --- JARVIS MEMORY CRUD ---
    findMemories: async (query) => {
        const userId = query.user;
        if (getDbStatus()) {
            return await JarvisMemory.find(query).sort({ createdAt: -1 });
        }
        const db = readLocalDb();
        let userMemories = db.memories.filter(m => m.user.toString() === userId.toString());
        if (query.category) {
            userMemories = userMemories.filter(m => m.category === query.category);
        }
        return userMemories.map(m => mockMongooseDoc(m, "memories"));
    },

    createMemory: async (memData) => {
        if (getDbStatus()) {
            return await JarvisMemory.create(memData);
        }
        const db = readLocalDb();
        const newMemory = {
            _id: generateId(),
            category: "fact",
            date: null,
            ...memData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        db.memories.push(newMemory);
        writeLocalDb(db);
        return mockMongooseDoc(newMemory, "memories");
    },

    deleteMemory: async (id, userId) => {
        if (getDbStatus()) {
            return await JarvisMemory.findOneAndDelete({ _id: id, user: userId });
        }
        const db = readLocalDb();
        const index = db.memories.findIndex(m => m._id.toString() === id.toString() && m.user.toString() === userId.toString());
        if (index === -1) return null;
        
        const deleted = db.memories[index];
        db.memories.splice(index, 1);
        writeLocalDb(db);
        return deleted;
    }
};
