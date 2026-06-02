import mongoose from "mongoose";

let isDbConnected = false;

const connectDB = async () => {
    try {
        // Attempt Atlas MongoDB connection
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000 // 5 seconds timeout
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        isDbConnected = true;
    } catch (error) {
        console.error(`❌ MongoDB Atlas Connection Error: ${error.message}`);
        console.log("⚠️ Fallback: Attempting to connect to local MongoDB database...");
        
        try {
            const localConn = await mongoose.connect("mongodb://127.0.0.1:27017/marketai", {
                serverSelectionTimeoutMS: 3000
            });
            console.log(`✅ Local MongoDB Connected: ${localConn.connection.host}`);
            isDbConnected = true;
        } catch (localError) {
            console.error(`❌ Local MongoDB Connection Error: ${localError.message}`);
            console.log("⚠️ Operating in offline mode. Local JSON database fallback (backend/data/local_db.json) will be used.");
            isDbConnected = false;
        }
    }
};

export const getDbStatus = () => isDbConnected;
export default connectDB;