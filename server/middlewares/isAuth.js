import jwt from "jsonwebtoken";

const isAuth = async (req, res, next) => {
  try {
    // 1. Try to get token from cookies (or fallback to Authorization header)
    let token = req.cookies?.token;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "User does not have a token" });
    }

    // 2. Verify token
    const verifyToken = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Extract userId (handle both possible payload shapes)
    req.userId = verifyToken.userId || verifyToken.id || verifyToken._id;

    if (!req.userId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      message: `Invalid or expired token: ${error.message}`,
    });
  }
};

export default isAuth;
