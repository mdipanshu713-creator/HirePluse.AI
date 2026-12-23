import User from "../models/user.models.js";
import genToken from "../config/token.js";

export const googleAuth = async (req, res) => {
  try {
    const { name, email } = req.body;

    // 1. Check if user exists
    let user = await User.findOne({ email });

    // 2. If not, create the user with 1000 credits
    if (!user) {
      user = await User.create({
        name,
        email,
        credits: 1000, // ✅ new user gets 1000 credits
      });
    }

    // 3. Generate token
    const token = await genToken(user._id);

    // 4. Put token in cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,       // Required for HTTPS on Render
      sameSite: "none",   // Required for cross-origin (frontend & backend on different domains)
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // 5. Send user data back
    return res.status(200).json(user);
  } catch (error) {
    console.error("Google Auth Error:", error);
    return res
      .status(500)
      .json({ message: `Google auth error: ${error.message}` });
  }
};

export const logout = async (req, res) => {
  try {
    // Must use the EXACT same attributes as when setting the cookie, otherwise browser won't clear it
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });
    return res.status(200).json({ message: "LogOut Successfully" });
  } catch (error) {
    return res.status(500).json({ message: `Logout Error: ${error.message}` });
  }
};
