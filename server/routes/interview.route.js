import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import {
    analyzeResume,
    finishInterview,
    generateQuestion,
    submitAnswer,
    getUserInterviews,   
    getInterviewById, 
    reportCheating   
} from "../controllers/Interview.controller.js";

const interviewRouter = express.Router();

interviewRouter.post("/resume", isAuth, upload.single("resume"), analyzeResume);
interviewRouter.post("/generate-questions", isAuth, generateQuestion);
interviewRouter.post("/submit-answer", isAuth, submitAnswer);
interviewRouter.post("/finish", isAuth, finishInterview);

interviewRouter.get("/history", isAuth, getUserInterviews);
interviewRouter.get("/:id", isAuth, getInterviewById);
interviewRouter.post("/report-cheating", isAuth, reportCheating);


export default interviewRouter;