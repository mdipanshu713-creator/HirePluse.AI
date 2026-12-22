import jwt from "jsonwebtoken";

const isAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;

        if (!token) {
            return res.status(401).json({ message: "User does not have a token" });
        }

        // If this fails, it throws an error and jumps to catch
        const verifyToken = jwt.verify(token, process.env.JWT_SECRET);

        // Extract the ID based on what you signed in token.js
        req.userId = verifyToken.userId; 

        next();
    } catch (error) {
        // 401 Unauthorized for bad/expired tokens
        return res.status(401).json({ message: `Invalid or expired token: ${error.message}` });
    }
};

export default isAuth;