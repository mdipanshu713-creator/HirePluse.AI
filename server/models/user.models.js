import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            unique: true,
            required: true,
        },
        credits: {
            type: Number,
            default: 500, // ✅ 500 free credits on first login / signup
        },
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;