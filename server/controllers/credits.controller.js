import User from "../models/user.models.js";

/* GET current credits */
export const getCredits = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("credits");
        if (!user) return res.status(404).json({ message: "User not found." });
        return res.status(200).json({ credits: user.credits });
    } catch (err) {
        console.error("Get credits error:", err);
        return res.status(500).json({ message: "Failed to get credits" });
    }
};

/* ADD credits (recharge) */
export const addCredits = async (req, res) => {
    try {
        const addAmount = Number(req.body.amount) || 0;
        if (addAmount <= 0 || addAmount > 10000) {
            return res.status(400).json({ message: "Invalid credit amount." });
        }

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: "User not found." });

        user.credits = (user.credits || 0) + addAmount;
        await user.save();

        return res.status(200).json({
            message: `Added ${addAmount} credits.`,
            credits: user.credits,
        });
    } catch (err) {
        console.error("Add credits error:", err);
        return res.status(500).json({ message: "Failed to add credits" });
    }
};