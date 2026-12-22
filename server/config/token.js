import jwt from "jsonwebtoken";

const genToken = async (userId) => {
  try {
    const token = jwt.sign(
      { userId },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    return token;
  } catch (error) {
    console.log(error);
    throw error; // ← let the caller know it failed
  }
};

export default genToken;