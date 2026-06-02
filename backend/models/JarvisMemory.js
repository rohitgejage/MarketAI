import mongoose from "mongoose";

const jarvisMemorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    category: {
        type: String,
        enum: ["routine", "fact", "reminder", "plan", "profile", "goal", "other"],
        default: "fact"
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

const JarvisMemory = mongoose.model("JarvisMemory", jarvisMemorySchema);
export default JarvisMemory;
