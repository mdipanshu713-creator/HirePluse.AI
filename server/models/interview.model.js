import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
    question: String,
    difficulty: String,
    type: { type: String, default: "theory" },
    timeLimit: Number,
    answer: String,
    feedback: String,
    score: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    correctness: { type: Number, default: 0 },
    voiceMetrics: {
        wordCount: { type: Number, default: 0 },
        timeTaken: { type: Number, default: 0 },
        wpm: { type: Number, default: 0 },
    },
    cameraMetrics: {
        cameraOn: { type: Boolean, default: false },
        toggles: { type: Number, default: 0 },
    },
    // ✅ NEW: cheating detection flags per question
    cheatFlags: {
        noFace: { type: Boolean, default: false },
        multipleFaces: { type: Boolean, default: false },
        lookingAway: { type: Boolean, default: false },
        tabSwitch: { type: Boolean, default: false },
        count: { type: Number, default: 0 },
    },
});

const interviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        role: { type: String, required: true },
        experience: { type: String, required: true },
        mode: {
            type: String,
            enum: [
                "HR",
                "Technical",
                "Technical Interview",
                "HR Interview",
                "Behavioral Interview",
            ],
            required: true,
        },
        resumeText: { type: String },
        questions: [questionSchema],
        finalScore: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ["Incomplete", "Completed", "Terminated"], // ✅ added Terminated
            default: "Incomplete",
        },
        // ✅ NEW: total cheating violations across the interview
        cheatCount: { type: Number, default: 0 },
        terminationReason: { type: String, default: null },
    },
    { timestamps: true }
);

const Interview = mongoose.model("Interview", interviewSchema);
export default Interview;