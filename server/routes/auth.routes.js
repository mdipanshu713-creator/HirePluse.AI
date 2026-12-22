import express from "express";
import { googleAuth, logout } from "../controllers/auth.controller.js";
import isAuth from "../middlewares/isAuth.js";
import User from "../models/user.models.js";

const router = express.Router();

router.post("/google", googleAuth);
router.post("/logout", logout);

// NEW ROUTE:
router.get("/me", isAuth, async (req, res) => {
    try {
        // req.userId comes from the isAuth middleware
        const user = await User.findById(req.userId);
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: `Get User Error: ${error.message}` });
    }
});

export default router;