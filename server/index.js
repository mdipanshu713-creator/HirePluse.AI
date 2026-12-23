import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/connectDb.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.route.js";
import interviewRouter from "./routes/interview.route.js";
import creditRouter from "./routes/credits.route.js";

dotenv.config();

const app = express();

// 1. CORS Configuration (Must be before routes)
app.use(cors({
  origin: "https://hirep-client.onrender.com", // Your Vite frontend port
  credentials: true,               // Allow cookies/credentials
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// 2. Body Parsers (Must be before routes)
app.use(express.json());
app.use(cookieParser());

// 3. Routes
app.use("/api/auth", authRouter)
app.use("/api/user",userRouter)
app.use("/api/interview",interviewRouter)
app.use("/api/credits", creditRouter);

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectDB();
});
