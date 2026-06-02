import mongoose from "mongoose";

const generationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    toolType: {
        type: String,
        required: true,
        enum: ['description', 'caption', 'seo', 'adcopy', 'hashtag', 'email', 'chat']
    },
    input: {
        type: String,
        required: true
    },
    output: {
        type: String,
        required: true
    },
    creditsUsed: {
        type: Number,
        default: 1
    }
}, {
    timestamps: true
});

const Generation = mongoose.model("Generation", generationSchema);

export default Generation;