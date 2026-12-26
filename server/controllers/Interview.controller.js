import fs from "fs";
import path from "path";
import { createRequire } from "module";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import mammoth from "mammoth";
import { askAi } from "../services/openRouter.services.js";
import User from "../models/user.models.js";
import Interview from "../models/interview.model.js";

// Resolve pdfjs font path
const require = createRequire(import.meta.url);
const pdfjsDistPath = require.resolve("pdfjs-dist/package.json");
const standardFontDataUrl =
    path.join(path.dirname(pdfjsDistPath), "standard_fonts").replace(/\\/g, "/") + "/";

/* ============================================================
   ✅ TIME LIMITS (in MINUTES)
   Theory / HR / Behavioral:
     Easy   -> 3 min   (180 sec)
     Medium -> 4 min   (240 sec)
     Hard   -> 4.5 min (270 sec)
   Coding:
     Easy   -> 8 min   (480 sec)
     Medium -> 20 min  (1200 sec)
     Hard   -> 30 min  (1800 sec)
   ============================================================ */
const THEORY_TIME_MIN = { easy: 3, medium: 4, hard: 4.5 };
const CODING_TIME_MIN = { easy: 8, medium:20, hard: 30 };

const toSeconds = (mins) => Math.round(mins * 60);

const TIME_LIMITS = {
    easy: toSeconds(THEORY_TIME_MIN.easy),
    medium: toSeconds(THEORY_TIME_MIN.medium),
    hard: toSeconds(THEORY_TIME_MIN.hard),
};

const CODING_TIME_LIMITS = {
    easy: toSeconds(CODING_TIME_MIN.easy),
    medium: toSeconds(CODING_TIME_MIN.medium),
    hard: toSeconds(CODING_TIME_MIN.hard),
};

const MIN_TIME = 30;
const MAX_TIME = 1800; // 30 min

// ✅ Each interview costs 50 credits
const INTERVIEW_COST = 50;

// ✅ Cheating detection config
const CHEAT_THRESHOLD = 3;

/* ============================================================
   Helper: Normalize AI-generated questions
   - Maps difficulty text -> easy / medium / hard
   - Derives timeLimit (in seconds) from difficulty & type
   ============================================================ */
const normalizeQuestions = (raw, defaultType, isCoding = false) => {
    let arr = [];

    if (Array.isArray(raw)) {
        arr = raw;
    } else if (typeof raw === "string") {
        const cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim();
        try {
            const parsed = JSON.parse(cleaned);
            if (Array.isArray(parsed)) arr = parsed;
            else if (Array.isArray(parsed?.questions)) arr = parsed.questions;
        } catch {
            arr = cleaned
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((q) => ({ question: q }));
        }
    }

    const mapDifficulty = (rawDiff) => {
        const d = String(rawDiff || "").toLowerCase().trim();
        if (d.includes("easy") || d.includes("basic") || d.includes("simple")) return "easy";
        if (
            d.includes("hard") ||
            d.includes("complex") ||
            d.includes("advanced") ||
            d.includes("difficult")
        )
            return "hard";
        if (d.includes("medium") || d.includes("intermediate") || d.includes("moderate"))
            return "medium";
        return "medium";
    };

    const fallbackDiffs = ["easy", "easy", "medium", "medium", "hard"];

    return arr
        .map((item, idx) => {
            const qText =
                typeof item === "string"
                    ? item.trim()
                    : typeof item?.question === "string"
                    ? item.question.trim()
                    : "";
            if (!qText) return null;

            let diff = mapDifficulty(item?.difficulty);
            if (!item?.difficulty) diff = fallbackDiffs[idx] || "medium";

            // Derive seconds strictly from difficulty & type (not raw AI timer)
            let tl = isCoding ? CODING_TIME_LIMITS[diff] : TIME_LIMITS[diff];

            tl = Math.max(MIN_TIME, Math.min(MAX_TIME, Math.round(tl)));

            return {
                question: qText,
                difficulty: diff,
                type: defaultType,
                timeLimit: tl, // seconds (used by frontend countdown)
            };
        })
        .filter(Boolean);
};

/* ============================================================
   1. ANALYZE RESUME
   ============================================================ */
export const analyzeResume = async (req, res) => {
    let filepath;
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Resume required" });
        }
        filepath = req.file.path;
        let resumeText = "";

        if (req.file.mimetype === "application/pdf") {
            const fileBuffer = await fs.promises.readFile(filepath);
            const uint8Array = new Uint8Array(fileBuffer);
            const pdf = await pdfjsLib.getDocument({
                data: uint8Array,
                standardFontDataUrl,
            }).promise;

            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const content = await page.getTextContent();
                const pageText = content.items.map((item) => item.str).join(" ");
                resumeText += pageText + "\n";
            }
        } else if (
            req.file.mimetype === "application/msword" ||
            req.file.mimetype ===
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
            const result = await mammoth.extractRawText({ path: filepath });
            resumeText = result.value;
        } else {
            return res.status(400).json({ message: "Unsupported file type" });
        }

        resumeText = resumeText.replace(/\s+/g, " ").trim();
        if (!resumeText) {
            return res.status(400).json({ message: "No readable text found in the document" });
        }

        const messages = [
            {
                role: "system",
                content: `Extract structured data from resume.
Return strictly JSON:
{
  "role": "string",
  "experience": "string",
  "projects": ["project1", "project2"],
  "skills": ["skill1", "skill2"]
}`,
            },
            { role: "user", content: resumeText },
        ];

        const aiResponse = await askAi(messages);

        let parsed;
        try {
            const cleaned = aiResponse.replace(/```json/g, "").replace(/```/g, "").trim();
            parsed = JSON.parse(cleaned);
        } catch (err) {
            console.error("AI JSON parse error:", err, aiResponse);
            return res.status(502).json({ message: "AI returned invalid JSON" });
        }

        const role = typeof parsed.role === "string" ? parsed.role : "";
        const experience = typeof parsed.experience === "string" ? parsed.experience : "";
        const projects = Array.isArray(parsed.projects) ? parsed.projects : [];
        const skills = Array.isArray(parsed.skills) ? parsed.skills : [];

        return res.status(200).json({
            message: "Resume analyzed successfully",
            role,
            experience,
            projects,
            skills,
            resumeText,
        });
    } catch (error) {
        console.error("Resume analysis error:", error);
        return res.status(500).json({ message: "Resume analysis failed" });
    } finally {
        if (filepath) {
            try {
                await fs.promises.unlink(filepath);
            } catch (err) {
                if (err.code !== "ENOENT") console.error("File cleanup error:", err);
            }
        }
    }
};

/* ============================================================
   2. GENERATE QUESTIONS
   ============================================================ */
export const generateQuestion = async (req, res) => {
    try {
        const role = req.body.role?.trim();
        const experience = req.body.experience?.trim();
        const mode = req.body.mode?.trim();
        const { resumeText, projects, skills } = req.body;

        if (!role || !experience || !mode) {
            return res.status(400).json({ message: "Role, Experience and Mode are required." });
        }

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: "User not found." });

        if ((user.credits || 0) < INTERVIEW_COST) {
            return res.status(403).json({
                message: `Not enough credits. You need ${INTERVIEW_COST} credits to start an interview.`,
                credits: user.credits || 0,
            });
        }

        const projectText = Array.isArray(projects) && projects.length ? projects.join(", ") : "None";
        const skillsText = Array.isArray(skills) && skills.length ? skills.join(", ") : "None";
        const safeResume = resumeText?.trim() || "None";

        const userPrompt = `
Role: ${role}
Experience: ${experience}
InterviewMode: ${mode}
Projects: ${projectText}
Skills: ${skillsText}
Resume: ${safeResume}
`.trim();

        let questionDocs = [];
        const modeLower = mode.toLowerCase();

        // TECHNICAL
        if (modeLower.includes("technical")) {
            const theoryMessages = [
                {
                    role: "system",
                    content: `You are a real human interviewer conducting a professional technical interview.
Generate exactly 5 conceptual/theoretical technical questions relevant to the candidate.
Return ONLY a valid JSON array of exactly 5 objects (no markdown, no explanation):
[
  { "question": "string", "difficulty": "easy|medium|hard" }
]
Rules:
- "question": single complete conversational sentence, no numbering.
- "difficulty": easy, medium, or hard based on actual complexity.
- Time limits handled by system (in minutes): easy=3, medium=4, hard=4.5.`,
                },
                { role: "user", content: userPrompt },
            ];

            const codingMessages = [
                {
                    role: "system",
                    content: `You are a senior technical interviewer conducting a coding round.
Generate exactly 5 technical coding questions.
Return ONLY a valid JSON array of exactly 5 objects (no markdown, no explanation):
[
  { "question": "string", "difficulty": "easy|medium|hard" }
]
Rules:
- "question": single sentence describing the coding problem, no numbering.
- "difficulty": easy, medium, or hard based on actual complexity.
- Time limits handled by system (in minutes): easy=8, medium=20, hard=30.`,
                },
                { role: "user", content: userPrompt },
            ];

            const [theoryRaw, codingRaw] = await Promise.all([
                askAi(theoryMessages),
                askAi(codingMessages),
            ]);

            const theoryQuestions = normalizeQuestions(theoryRaw, "theory", false).slice(0, 5);
            const codingQuestions = normalizeQuestions(codingRaw, "coding", true).slice(0, 5);

            questionDocs = [...theoryQuestions, ...codingQuestions];

            if (!questionDocs.length) {
                return res.status(502).json({ message: "AI did not return any questions" });
            }
        }
        // HR
        else if (modeLower.includes("hr")) {
            const hrMessages = [
                {
                    role: "system",
                    content: `You are an HR interviewer. Generate exactly 5 HR questions.
Return ONLY a valid JSON array of exactly 5 objects:
[
  { "question": "string", "difficulty": "easy|medium|hard" }
]
Rules:
- single complete sentence, no numbering.
- time limits handled by system (in minutes): easy=3, medium=4, hard=4.5.`,
                },
                { role: "user", content: userPrompt },
            ];

            const aiResponse = await askAi(hrMessages);
            questionDocs = normalizeQuestions(aiResponse, "hr", false).slice(0, 5);

            if (!questionDocs.length) {
                return res.status(502).json({ message: "AI did not return any questions" });
            }
        }
        // BEHAVIORAL
        else {
            const behavioralMessages = [
                {
                    role: "system",
                    content: `You are a behavioral interviewer. Generate exactly 5 STAR-style questions.
Each question starts with "Tell me about a time..." or "Describe a situation...".
Return ONLY a valid JSON array of exactly 5 objects:
[
  { "question": "string", "difficulty": "easy|medium|hard" }
]
Rules:
- single complete sentence, no numbering.
- time limits handled by system (in minutes): easy=3, medium=4, hard=4.5.`,
                },
                { role: "user", content: userPrompt },
            ];

            const aiResponse = await askAi(behavioralMessages);
            questionDocs = normalizeQuestions(aiResponse, "behavioral", false).slice(0, 5);

            if (!questionDocs.length) {
                return res.status(502).json({ message: "AI did not return any questions" });
            }
        }

        const interview = await Interview.create({
            userId: req.userId,
            role,
            experience,
            mode,
            resumeText: safeResume,
            questions: questionDocs,
            status: "Incomplete",
        });

        user.credits = (user.credits || 0) - INTERVIEW_COST;
        await user.save();

        return res.status(200).json({
            message: "Questions generated successfully",
            interviewId: interview._id,
            questions: interview.questions.map((q) => ({
                _id: q._id,
                question: q.question,
                difficulty: q.difficulty,
                type: q.type,
                timeLimit: q.timeLimit,          // seconds (for timer)
                timeLimitMinutes: +(q.timeLimit / 60).toFixed(2), // minutes (for display)
            })),
            creditsLeft: user.credits,
        });
    } catch (error) {
        console.error("Generate question error:", error);
        return res.status(500).json({ message: "Failed to generate questions" });
    }
};

/* ============================================================
   3. SUBMIT ANSWER
   ============================================================ */
export const submitAnswer = async (req, res) => {
    try {
        const {
            interviewId,
            questionIndex,
            answer,
            timeTaken,
            voiceMetrics,
            cameraMetrics,
            cheatFlags,
        } = req.body;

        if (!interviewId || questionIndex === undefined) {
            return res.status(400).json({ message: "Interview ID and question index are required." });
        }

        const interview = await Interview.findById(interviewId);
        if (!interview) return res.status(404).json({ message: "Interview not found." });

        if (String(interview.userId) !== String(req.userId)) {
            return res.status(403).json({ message: "Not authorized." });
        }

        if (interview.status === "Terminated") {
            return res.status(403).json({
                message: "Interview terminated due to cheating.",
                terminated: true,
            });
        }

        const question = interview.questions[questionIndex];
        if (!question) return res.status(404).json({ message: "Question not found." });

        const wordCount = answer ? answer.trim().split(/\s+/).length : 0;
        const wpm = timeTaken && timeTaken > 0 ? Math.round((wordCount / timeTaken) * 60) : 0;

        const safeVoiceMetrics = {
            wordCount,
            timeTaken: timeTaken || 0,
            wpm,
            ...(voiceMetrics || {}),
        };

        const safeCameraMetrics = {
            cameraOn: Boolean(cameraMetrics?.cameraOn),
            toggles: Number(cameraMetrics?.toggles) || 0,
        };

        const safeCheatFlags = {
            noFace: Boolean(cheatFlags?.noFace),
            multipleFaces: Boolean(cheatFlags?.multipleFaces),
            lookingAway: Boolean(cheatFlags?.lookingAway),
            tabSwitch: Boolean(cheatFlags?.tabSwitch),
            count: Number(cheatFlags?.count) || 0,
        };

        const prevCount = interview.cheatCount || 0;
        const newCheatCount = prevCount + safeCheatFlags.count;
        interview.cheatCount = newCheatCount;

        if (newCheatCount >= CHEAT_THRESHOLD) {
            interview.status = "Terminated";
            interview.terminationReason = "Cheating detected (face/tab violations)";
            await interview.save();
            return res.status(200).json({
                message: "Interview terminated due to repeated cheating violations.",
                terminated: true,
                cheatCount: newCheatCount,
            });
        }

        // No answer
        if (!answer || !answer.trim()) {
            question.answer = "";
            question.confidence = 0;
            question.communication = 0;
            question.correctness = 0;
            question.score = 0;
            question.feedback = "You did not submit an answer.";
            question.voiceMetrics = safeVoiceMetrics;
            question.cameraMetrics = safeCameraMetrics;
            question.cheatFlags = safeCheatFlags;

            markInterviewCompleteIfDone(interview);
            await interview.save();

            return res.status(200).json({
                message: "No answer submitted.",
                confidence: 0,
                communication: 0,
                correctness: 0,
                finalScore: 0,
                feedback: question.feedback,
                voiceMetrics: safeVoiceMetrics,
                cameraMetrics: safeCameraMetrics,
                cheatFlags: safeCheatFlags,
            });
        }

        // Time exceeded check (question.timeLimit is in seconds)
        const exceeded =
            typeof timeTaken === "number" &&
            question.timeLimit > 0 &&
            timeTaken > question.timeLimit;

        if (exceeded) {
            question.answer = answer.trim();
            question.confidence = 0;
            question.communication = 0;
            question.correctness = 0;
            question.score = 0;
            question.feedback = "Time limit exceeded. Answer not evaluated.";
            question.voiceMetrics = safeVoiceMetrics;
            question.cameraMetrics = safeCameraMetrics;
            question.cheatFlags = safeCheatFlags;

            markInterviewCompleteIfDone(interview);
            await interview.save();

            return res.status(200).json({
                message: "Time limit exceeded.",
                confidence: 0,
                communication: 0,
                correctness: 0,
                finalScore: 0,
                feedback: question.feedback,
                timeExceeded: true,
                voiceMetrics: safeVoiceMetrics,
                cameraMetrics: safeCameraMetrics,
                cheatFlags: safeCheatFlags,
            });
        }

        const isCoding = question.type === "coding";
        const isHR = question.type === "hr";
        const isBehavioral = question.type === "behavioral";

        const cheatNote =
            safeCheatFlags.count > 0
                ? `\n⚠️ Cheating signals detected: noFace=${safeCheatFlags.noFace}, multipleFaces=${safeCheatFlags.multipleFaces}, lookingAway=${safeCheatFlags.lookingAway}, tabSwitch=${safeCheatFlags.tabSwitch}. Reduce Confidence score significantly for this answer.`
                : "";

        const messages = [
            {
                role: "system",
                content: `You are a professional human interviewer evaluating a candidate's ${question.type || "theory"} answer in a real interview.
The candidate answered by voice (speech-to-text) AND had a live camera feed during the interview.
Score in 3 areas (0-10):
1. Confidence - clear, confident, well-presented?
2. Communication - simple, clear, easy to understand?
3. Correctness - accurate, relevant, complete?
${isCoding ? "- Coding: consider logic, complexity, edge cases, code quality." : ""}
${isHR ? "- HR: consider motivation clarity, professionalism, honesty." : ""}
${isBehavioral ? "- Behavioral: consider STAR structure, ownership, reflection." : ""}

Voice: ignore minor typos, penalize excessive filler words, low WPM lowers Confidence.
Camera: if camera OFF all answer → slightly reduce Confidence; multiple toggles → note reduced confidence.${cheatNote}

Feedback: 10-15 words natural, no repeat question, no scoring explanation.
finalScore = avg(confidence, communication, correctness), rounded.

Return ONLY valid JSON:
{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short human feedback"
}`,
            },
            {
                role: "user",
                content: `Question: ${question.question}
Answer: ${answer}
Candidate spoke ${safeVoiceMetrics.wordCount} words in ${safeVoiceMetrics.timeTaken} seconds (${safeVoiceMetrics.wpm} WPM).
Time limit for this question: ${question.timeLimit}s (${(question.timeLimit / 60).toFixed(1)} min).
Camera was ${safeCameraMetrics.cameraOn ? "ON" : "OFF"} with ${safeCameraMetrics.toggles} toggles.
Cheat flags: ${JSON.stringify(safeCheatFlags)}`,
            },
        ];

        const aiResponse = await askAi(messages);

        let parsed;
        try {
            const cleaned = aiResponse.replace(/```json/g, "").replace(/```/g, "").trim();
            parsed = JSON.parse(cleaned);
        } catch (err) {
            console.error("AI JSON parse error:", err, aiResponse);
            return res.status(502).json({ message: "AI returned invalid JSON" });
        }

        const clamp = (n) => Math.max(0, Math.min(10, Number(n) || 0));
        const confidence = clamp(parsed.confidence);
        const communication = clamp(parsed.communication);
        const correctness = clamp(parsed.correctness);
        const finalScore = Math.round((confidence + communication + correctness) / 3);
        const feedback = typeof parsed.feedback === "string" ? parsed.feedback : "";

        question.answer = answer.trim();
        question.confidence = confidence;
        question.communication = communication;
        question.correctness = correctness;
        question.score = finalScore;
        question.feedback = feedback;
        question.voiceMetrics = safeVoiceMetrics;
        question.cameraMetrics = safeCameraMetrics;
        question.cheatFlags = safeCheatFlags;

        markInterviewCompleteIfDone(interview);
        await interview.save();

        return res.status(200).json({
            message: "Answer submitted successfully",
            confidence,
            communication,
            correctness,
            finalScore,
            feedback,
            timeExceeded: false,
            timeLimit: question.timeLimit,
            timeLimitMinutes: +(question.timeLimit / 60).toFixed(2),
            voiceMetrics: safeVoiceMetrics,
            cameraMetrics: safeCameraMetrics,
            cheatFlags: safeCheatFlags,
            cheatCount: newCheatCount,
            interviewStatus: interview.status,
            interviewFinalScore: interview.finalScore,
        });
    } catch (error) {
        console.error("Submit answer error:", error);
        return res.status(500).json({ message: "Failed to evaluate answer" });
    }
};

/* ============================================================
   3b. REPORT CHEATING
   ============================================================ */
export const reportCheating = async (req, res) => {
    try {
        const { interviewId, reason } = req.body;
        if (!interviewId) {
            return res.status(400).json({ message: "Interview ID required." });
        }

        const interview = await Interview.findById(interviewId);
        if (!interview) return res.status(404).json({ message: "Interview not found." });

        if (String(interview.userId) !== String(req.userId)) {
            return res.status(403).json({ message: "Not authorized." });
        }

        interview.cheatCount = (interview.cheatCount || 0) + 1;

        if (interview.cheatCount >= CHEAT_THRESHOLD) {
            interview.status = "Terminated";
            interview.terminationReason = reason || "Cheating detected by camera";
            await interview.save();

            return res.status(200).json({
                message: "Interview terminated due to cheating.",
                terminated: true,
                cheatCount: interview.cheatCount,
            });
        }

        await interview.save();

        return res.status(200).json({
            message: "Cheating warning recorded.",
            terminated: false,
            cheatCount: interview.cheatCount,
            warningsLeft: CHEAT_THRESHOLD - interview.cheatCount,
        });
    } catch (error) {
        console.error("Report cheating error:", error);
        return res.status(500).json({ message: "Failed to record cheating." });
    }
};

/* ============================================================
   Helper
   ============================================================ */
function markInterviewCompleteIfDone(interview) {
    const answeredCount = interview.questions.filter(
        (q) => q.answer && q.answer.trim().length > 0
    ).length;

    if (answeredCount === interview.questions.length) {
        interview.status = "Completed";
        interview.finalScore = Math.round(
            interview.questions.reduce((sum, q) => sum + (q.score || 0), 0) /
                interview.questions.length
        );
    }
}

/* ============================================================
   4. FINISH INTERVIEW
   ============================================================ */
export const finishInterview = async (req, res) => {
    try {
        const { interviewId } = req.body;
        if (!interviewId) {
            return res.status(400).json({ message: "Interview ID is required." });
        }

        const interview = await Interview.findById(interviewId);
        if (!interview) return res.status(404).json({ message: "Failed to find Interview" });
        if (String(interview.userId) !== String(req.userId)) {
            return res.status(403).json({ message: "Not authorized." });
        }

        const totalQuestion = interview.questions.length;
        let totalScore = 0,
            totalConfidence = 0,
            totalCommunication = 0,
            totalCorrectness = 0,
            totalWpm = 0,
            totalTime = 0,
            wpmCount = 0,
            cameraOnCount = 0,
            totalCameraToggles = 0;

        interview.questions.forEach((q) => {
            totalScore += q.score || 0;
            totalConfidence += q.confidence || 0;
            totalCommunication += q.communication || 0;
            totalCorrectness += q.correctness || 0;

            if (q.voiceMetrics?.wpm) {
                totalWpm += q.voiceMetrics.wpm;
                wpmCount++;
            }
            if (q.voiceMetrics?.timeTaken) totalTime += q.voiceMetrics.timeTaken;

            if (q.cameraMetrics?.cameraOn) cameraOnCount++;
            totalCameraToggles += q.cameraMetrics?.toggles || 0;
        });

        const finalScore = totalQuestion ? totalScore / totalQuestion : 0;
        const avgConfidence = totalQuestion ? totalConfidence / totalQuestion : 0;
        const avgCorrectness = totalQuestion ? totalCorrectness / totalQuestion : 0;
        const avgCommunication = totalQuestion ? totalCommunication / totalQuestion : 0;
        const avgWpm = wpmCount ? Math.round(totalWpm / wpmCount) : 0;

        interview.finalScore = Math.round(finalScore);
        if (interview.status !== "Terminated") {
            interview.status = "Completed";
        }
        await interview.save();

        return res.status(200).json({
            finalScore: Number(finalScore.toFixed(1)),
            confidence: Number(avgConfidence.toFixed(1)),
            communication: Number(avgCommunication.toFixed(1)),
            correctness: Number(avgCorrectness.toFixed(1)),
            status: interview.status,
            cheatCount: interview.cheatCount || 0,
            terminationReason: interview.terminationReason || null,
            voiceSummary: {
                avgWpm,
                totalSpeakingTime: totalTime,
            },
            cameraSummary: {
                cameraOnPercent: totalQuestion
                    ? Math.round((cameraOnCount / totalQuestion) * 100)
                    : 0,
                totalToggles: totalCameraToggles,
            },
            questionWiseScore: interview.questions.map((q) => ({
                question: q.question,
                type: q.type || "theory",
                difficulty: q.difficulty || "medium",
                timeLimit: q.timeLimit || TIME_LIMITS.medium,
                timeLimitMinutes: +((q.timeLimit || TIME_LIMITS.medium) / 60).toFixed(2),
                score: q.score || 0,
                feedback: q.feedback || "",
                confidence: q.confidence || 0,
                communication: q.communication || 0,
                correctness: q.correctness || 0,
                voiceMetrics: q.voiceMetrics || null,
                cameraMetrics: q.cameraMetrics || null,
                cheatFlags: q.cheatFlags || null,
            })),
        });
    } catch (error) {
        console.error("Finish interview error:", error);
        return res.status(500).json({
            message: `Failed to finish Interview: ${error.message}`,
        });
    }
};

/* ============================================================
   5. GET ALL INTERVIEWS (History)
   ============================================================ */
export const getUserInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({ userId: req.userId })
            .sort({ createdAt: -1 })
            .select("role experience mode finalScore status createdAt questions cheatCount");

        const formatted = interviews.map((iv) => {
            const totalQ = iv.questions?.length || 0;
            const answeredQ = iv.questions?.filter((q) => q.answer && q.answer.trim()).length || 0;
            const confidence =
                totalQ > 0
                    ? iv.questions.reduce((s, q) => s + (q.confidence || 0), 0) / totalQ
                    : 0;
            const communication =
                totalQ > 0
                    ? iv.questions.reduce((s, q) => s + (q.communication || 0), 0) / totalQ
                    : 0;
            const correctness =
                totalQ > 0
                    ? iv.questions.reduce((s, q) => s + (q.correctness || 0), 0) / totalQ
                    : 0;

            return {
                _id: iv._id,
                role: iv.role,
                experience: iv.experience,
                mode: iv.mode,
                finalScore: iv.finalScore || 0,
                status: iv.status,
                cheatCount: iv.cheatCount || 0,
                totalQuestions: totalQ,
                answeredQuestions: answeredQ,
                confidence: Number(confidence.toFixed(1)),
                communication: Number(communication.toFixed(1)),
                correctness: Number(correctness.toFixed(1)),
                createdAt: iv.createdAt,
            };
        });

        return res.status(200).json({
            message: "Interviews fetched successfully",
            interviews: formatted,
        });
    } catch (error) {
        console.error("Get history error:", error);
        return res.status(500).json({ message: "Failed to fetch interview history" });
    }
};

/* ============================================================
   6. GET SINGLE INTERVIEW REPORT
   ============================================================ */
export const getInterviewById = async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.id);
        if (!interview) {
            return res.status(404).json({ message: "Interview not found" });
        }
        if (String(interview.userId) !== String(req.userId)) {
            return res.status(403).json({ message: "Not authorized." });
        }

        const totalQuestion = interview.questions.length;
        let totalScore = 0,
            totalConfidence = 0,
            totalCommunication = 0,
            totalCorrectness = 0;

        interview.questions.forEach((q) => {
            totalScore += q.score || 0;
            totalConfidence += q.confidence || 0;
            totalCommunication += q.communication || 0;
            totalCorrectness += q.correctness || 0;
        });

        return res.status(200).json({
            interviewId: interview._id,
            role: interview.role,
            experience: interview.experience,
            mode: interview.mode,
            finalScore: totalQuestion ? Number((totalScore / totalQuestion).toFixed(1)) : 0,
            confidence: totalQuestion ? Number((totalConfidence / totalQuestion).toFixed(1)) : 0,
            communication: totalQuestion ? Number((totalCommunication / totalQuestion).toFixed(1)) : 0,
            correctness: totalQuestion ? Number((totalCorrectness / totalQuestion).toFixed(1)) : 0,
            status: interview.status,
            cheatCount: interview.cheatCount || 0,
            terminationReason: interview.terminationReason || null,
            createdAt: interview.createdAt,
            questionWiseScore: interview.questions.map((q) => ({
                question: q.question,
                type: q.type || "theory",
                difficulty: q.difficulty || "medium",
                timeLimit: q.timeLimit || TIME_LIMITS.medium,
                timeLimitMinutes: +((q.timeLimit || TIME_LIMITS.medium) / 60).toFixed(2),
                score: q.score || 0,
                feedback: q.feedback || "",
                confidence: q.confidence || 0,
                communication: q.communication || 0,
                correctness: q.correctness || 0,
                cheatFlags: q.cheatFlags || null,
            })),
        });
    } catch (error) {
        console.error("Get interview error:", error);
        return res.status(500).json({ message: "Failed to fetch interview report" });
    }
};
