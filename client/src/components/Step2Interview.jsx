import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { ServerUrl } from '../App';
import { setUserData } from '../redux/userSlice';
import avatarVideo from '../assets/videos/male-ai.mp4';
import {
    FaMicrophone,
    FaStop,
    FaPaperPlane,
    FaVolumeHigh,
    FaCamera,
    FaCode,
    FaTriangleExclamation,
} from 'react-icons/fa6';

const LANGUAGES = [
    { id: 'javascript', label: 'JavaScript', ext: 'js', starter: '// Write your solution here\nfunction solution() {\n  \n}\n' },
    { id: 'python', label: 'Python', ext: 'py', starter: '# Write your solution here\ndef solution():\n    pass\n' },
    { id: 'java', label: 'Java', ext: 'java', starter: 'class Solution {\n    public static void main(String[] args) {\n        \n    }\n}\n' },
    { id: 'cpp', label: 'C++', ext: 'cpp', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n' },
    { id: 'c', label: 'C', ext: 'c', starter: '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n' },
];

const PREFERRED_VOICES = [
    "Google US English",
    "Microsoft Aria Online (Natural) - English (United States)",
    "Microsoft Guy Online (Natural) - English (United States)",
    "Microsoft Jenny Online (Natural) - English (United States)",
    "Samantha",
    "Karen",
    "Daniel",
    "Alex",
];

const SESSION_KEY = 'activeInterviewSession';
const CHEAT_THRESHOLD = 3;

function Step2Interview({ interviewData, onFinish }) {
    const dispatch = useDispatch();
    const userDataRedux = useSelector((state) => state.user?.userData);

    const safeData = interviewData || {
        role: "Candidate",
        experience: "Fresher",
        mode: "Technical Interview",
        resumeText: "",
        project: [],
        skills: [],
    };

    const [questions, setQuestions] = useState([]);
    const [interviewId, setInterviewId] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [currentQuestion, setCurrentQuestion] = useState(null);

    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState("");

    const [selectedLang, setSelectedLang] = useState('javascript');
    const [code, setCode] = useState(LANGUAGES[0].starter);

    const [cameraOn, setCameraOn] = useState(false);
    const [cameraError, setCameraError] = useState("");
    const [cameraToggles, setCameraToggles] = useState(0);

    const [timeLeft, setTimeLeft] = useState(0);
    const [timeTaken, setTimeTaken] = useState(0);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // ✅ Cheating state
    const [cheatCount, setCheatCount] = useState(0);
    const [cheatWarning, setCheatWarning] = useState("");
    const [terminated, setTerminated] = useState(false);
    const [terminationReason, setTerminationReason] = useState("");

    const recognitionRef = useRef(null);
    const finalTranscriptRef = useRef(""); // ✅ Holds finalized speech only
    const timerRef = useRef(null);
    const startTimeRef = useRef(null);
    const videoRef = useRef(null);
    const cameraVideoRef = useRef(null);
    const streamRef = useRef(null);
    const selectedVoiceRef = useRef(null);
    const faceCheckRef = useRef(null);
    const cheatFlagsRef = useRef({
        noFace: false,
        multipleFaces: false,
        lookingAway: false,
        tabSwitch: false,
        count: 0,
    });

    // ============================================================
    // Load best human voice
    // ============================================================
    useEffect(() => {
        const loadVoices = () => {
            const voices = window.speechSynthesis.getVoices();
            if (!voices.length) return;
            let picked = voices.find((v) =>
                PREFERRED_VOICES.some((n) => v.name.toLowerCase().includes(n.toLowerCase()))
            );
            if (!picked) picked = voices.find((v) => v.lang === "en-US");
            if (!picked) picked = voices.find((v) => v.lang.startsWith("en"));
            selectedVoiceRef.current = picked || voices[0];
        };
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
        return () => { window.speechSynthesis.onvoiceschanged = null; };
    }, []);

    // ============================================================
    // Camera
    // ============================================================
    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: "user" },
                audio: false,
            });
            streamRef.current = stream;
            setCameraOn(true);
            setCameraError("");
        } catch (err) {
            setCameraOn(false);
            setCameraError("Camera blocked");
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (cameraVideoRef.current) cameraVideoRef.current.srcObject = null;
        setCameraOn(false);
    };

    useEffect(() => {
        if (cameraOn && cameraVideoRef.current && streamRef.current) {
            cameraVideoRef.current.srcObject = streamRef.current;
            cameraVideoRef.current.play().catch(() => {});
        }
    }, [cameraOn]);

    useEffect(() => {
        startCamera();
        return () => stopCamera();
    }, []);

    // ============================================================
    // ✅ CHEATING DETECTION (face + tab switch)
    // ============================================================
    useEffect(() => {
        if (!cameraOn || terminated) return;

        const handleVisibility = () => {
            if (document.hidden) triggerCheat("Tab switch detected", "tabSwitch");
        };
        const handleBlur = () => triggerCheat("Window lost focus", "tabSwitch");

        document.addEventListener("visibilitychange", handleVisibility);
        window.addEventListener("blur", handleBlur);

        const FaceDetectorCtor = window.FaceDetector;

        faceCheckRef.current = setInterval(async () => {
            if (!cameraVideoRef.current || terminated) return;
            if (!FaceDetectorCtor) return;

            try {
                const detector = new FaceDetectorCtor({ maxDetectedFaces: 5 });
                const faces = await detector.detect(cameraVideoRef.current);

                if (faces.length === 0) {
                    triggerCheat("No face detected in camera", "noFace");
                } else if (faces.length > 1) {
                    triggerCheat("Multiple faces detected", "multipleFaces");
                }
            } catch (err) {
                // ignore
            }
        }, 2000);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibility);
            window.removeEventListener("blur", handleBlur);
            if (faceCheckRef.current) clearInterval(faceCheckRef.current);
        };
    }, [cameraOn, terminated]);

    const triggerCheat = async (reason, flag) => {
        if (terminated) return;

        cheatFlagsRef.current = {
            ...cheatFlagsRef.current,
            [flag]: true,
            count: cheatFlagsRef.current.count + 1,
        };

        const newCount = cheatCount + 1;
        setCheatCount(newCount);

        setCheatWarning(`⚠️ ${reason} — Violation ${newCount}/${CHEAT_THRESHOLD}`);
        setTimeout(() => setCheatWarning(""), 4000);

        if (interviewId) {
            try {
                const res = await axios.post(
                    `${ServerUrl}/api/interview/report-cheating`,
                    { interviewId, reason },
                    { withCredentials: true }
                );

                if (res.data?.terminated) terminateInterview(reason);
            } catch (err) {
                console.warn("Cheat report error:", err?.message);
            }
        }

        if (newCount >= CHEAT_THRESHOLD) terminateInterview(reason);
    };

    const terminateInterview = (reason) => {
        setTerminated(true);
        setTerminationReason(reason || "Cheating detected");
        stopCamera();
        window.speechSynthesis.cancel();
        localStorage.removeItem(SESSION_KEY);
    };

    // ============================================================
    // Restore session OR generate new
    // ============================================================
    useEffect(() => {
        const initInterview = async () => {
            setLoading(true);

            try {
                const saved = localStorage.getItem(SESSION_KEY);
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (parsed?.interviewId && parsed?.questions?.length) {
                        setInterviewId(parsed.interviewId);
                        setQuestions(parsed.questions);
                        const idx = Math.min(
                            parsed.currentIndex || 0,
                            parsed.questions.length - 1
                        );
                        setCurrentIndex(idx);
                        setCurrentQuestion(parsed.questions[idx]);
                        setLoading(false);
                        setTimeout(() => speakText(parsed.questions[idx].question), 300);
                        return;
                    }
                }
            } catch (e) {
                console.warn("Session restore failed:", e);
            }

            try {
                const res = await axios.post(
                    `${ServerUrl}/api/interview/generate-questions`,
                    {
                        role: safeData.role,
                        experience: safeData.experience,
                        mode: safeData.mode,
                        resumeText: safeData.resumeText,
                        projects: safeData.project,
                        skills: safeData.skills,
                    },
                    { withCredentials: true }
                );
                const qs = res.data.questions || [];
                const id = res.data.interviewId;

                if (typeof res.data.creditsLeft === "number" && userDataRedux) {
                    dispatch(setUserData({ ...userDataRedux, credits: res.data.creditsLeft }));
                }

                setQuestions(qs);
                setInterviewId(id);

                localStorage.setItem(
                    SESSION_KEY,
                    JSON.stringify({ interviewId: id, questions: qs, currentIndex: 0 })
                );

                if (qs.length > 0) {
                    setCurrentQuestion(qs[0]);
                    setTimeout(() => speakText(qs[0].question), 300);
                }
            } catch (err) {
                if (err.response?.status === 403) {
                    alert(err.response?.data?.message || "Not enough credits.");
                    window.location.href = "/credits";
                    return;
                }
                alert("Failed to load questions. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        initInterview();
    }, []);

    // ============================================================
    // ✅ FIXED Speech recognition
    // ============================================================
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event) => {
            let interim = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                const text = result[0].transcript;

                if (result.isFinal) {
                    // ✅ Append only finalized text to the persistent buffer
                    finalTranscriptRef.current += text + " ";
                } else {
                    // ✅ Interim text is temporary — will be overwritten next event
                    interim += text;
                }
            }

            // Show finalized + current interim (interim is NOT saved permanently)
            setTranscript((finalTranscriptRef.current + interim).trim());
        };

        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognitionRef.current = recognition;

        return () => {
            recognition.stop();
            window.speechSynthesis.cancel();
        };
    }, []);

    // ============================================================
    // Timer
    // ============================================================
    useEffect(() => {
        if (!currentQuestion || terminated) return;
        const limit = currentQuestion.timeLimit || 60;
        setTimeLeft(limit);
        setTimeTaken(0);
        startTimeRef.current = Date.now();

        timerRef.current = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
            const remaining = limit - elapsed;
            setTimeTaken(elapsed);
            setTimeLeft(remaining > 0 ? remaining : 0);
            if (remaining <= 0) {
                clearInterval(timerRef.current);
                if (!submitting) handleSubmit(true);
            }
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [currentQuestion, terminated]);

    // Human-like TTS
    const speakText = (text) => {
        if (!window.speechSynthesis || !text) return;
        window.speechSynthesis.cancel();

        const sentences = text
            .replace(/([.?!])\s*/g, "$1|")
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean);

        let idx = 0;
        const speakNext = () => {
            if (idx >= sentences.length) {
                setIsSpeaking(false);
                if (videoRef.current) videoRef.current.pause();
                return;
            }
            const utter = new SpeechSynthesisUtterance(sentences[idx]);
            utter.lang = "en-US";
            utter.rate = 0.95;
            utter.pitch = 1.0;
            if (selectedVoiceRef.current) utter.voice = selectedVoiceRef.current;

            utter.onstart = () => {
                setIsSpeaking(true);
                if (videoRef.current) {
                    if (idx === 0) videoRef.current.currentTime = 0;
                    videoRef.current.play().catch(() => {});
                }
            };
            utter.onend = () => { idx++; setTimeout(speakNext, 250); };
            utter.onerror = () => { idx++; setTimeout(speakNext, 200); };
            window.speechSynthesis.speak(utter);
        };
        speakNext();
    };

    // ============================================================
    // ✅ FIXED toggleListening
    // ============================================================
    const toggleListening = () => {
        if (!recognitionRef.current) return alert("Voice not supported in this browser.");

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            // Reset buffers cleanly before starting a fresh recording
            finalTranscriptRef.current = "";
            setTranscript("");
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.warn("Recognition start error:", e);
            }
        }
    };

    // ✅ Typing support: sync manual edits into the persistent buffer
    const handleTranscriptChange = (e) => {
        const val = e.target.value;
        setTranscript(val);
        finalTranscriptRef.current = val ? val + " " : "";
    };

    const handleLanguageChange = (e) => {
        const langId = e.target.value;
        setSelectedLang(langId);
        const found = LANGUAGES.find((l) => l.id === langId);
        if (found) setCode(found.starter);
    };

    // ============================================================
    // Submit Answer
    // ============================================================
    const handleSubmit = async (autoSubmit = false) => {
        if (terminated) return;

        const isCoding = currentQuestion?.type === "coding";
        const answer = isCoding ? code.trim() : transcript.trim();

        if (!answer && !autoSubmit) {
            return alert(isCoding ? "Please write your code first." : "Please speak or type your answer first.");
        }

        if (recognitionRef.current) recognitionRef.current.stop();
        setIsListening(false);
        clearInterval(timerRef.current);
        window.speechSynthesis.cancel();

        setSubmitting(true);
        try {
            const res = await axios.post(
                `${ServerUrl}/api/interview/submit-answer`,
                {
                    interviewId,
                    questionIndex: currentIndex,
                    answer: isCoding ? `[${selectedLang}]\n${answer}` : answer,
                    timeTaken,
                    voiceMetrics: {
                        wordCount: answer.split(/\s+/).filter(Boolean).length,
                        timeTaken,
                    },
                    cameraMetrics: { cameraOn, toggles: cameraToggles },
                    cheatFlags: cheatFlagsRef.current,
                },
                { withCredentials: true }
            );

            if (res.data?.terminated) {
                terminateInterview("Too many cheating violations");
                return;
            }

            cheatFlagsRef.current = {
                noFace: false,
                multipleFaces: false,
                lookingAway: false,
                tabSwitch: false,
                count: cheatFlagsRef.current.count,
            };

            await handleNext();
        } catch (err) {
            if (err.response?.status === 403 && err.response?.data?.terminated) {
                terminateInterview("Interview terminated");
                return;
            }
            alert("Failed to submit answer. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Next OR finish
    const handleNext = async () => {
        if (terminated) return;

        const nextIndex = currentIndex + 1;

        if (nextIndex >= questions.length) {
            localStorage.removeItem(SESSION_KEY);
            stopCamera();
            try {
                const res = await axios.post(
                    `${ServerUrl}/api/interview/finish`,
                    { interviewId },
                    { withCredentials: true }
                );
                if (onFinish) onFinish(res.data);
            } catch (err) {
                alert("Failed to finish interview.");
            }
            return;
        }

        setCurrentIndex(nextIndex);
        setCurrentQuestion(questions[nextIndex]);
        setTranscript("");
        finalTranscriptRef.current = ""; // ✅ clear persistent buffer on new question

        localStorage.setItem(
            SESSION_KEY,
            JSON.stringify({ interviewId, questions, currentIndex: nextIndex })
        );

        const next = questions[nextIndex];
        if (next.type === "coding") {
            const currentLang = LANGUAGES.find((l) => l.id === selectedLang) || LANGUAGES[0];
            setCode(currentLang.starter);
        }
        speakText(questions[nextIndex].question);
    };

    // ============================================================
    // Terminated screen
    // ============================================================
    if (terminated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
                <div className="max-w-md w-full bg-rose-500/10 border border-rose-500/40 rounded-3xl p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-4 text-3xl">
                        <FaTriangleExclamation />
                    </div>
                    <h2 className="text-2xl font-extrabold text-white mb-2">
                        Interview Terminated
                    </h2>
                    <p className="text-rose-300 text-sm mb-2">
                        {terminationReason || "Cheating detected by camera proctoring."}
                    </p>
                    <p className="text-slate-400 text-xs mb-6">
                        Violations: {cheatCount} / {CHEAT_THRESHOLD}
                    </p>
                    <button
                        onClick={() => (window.location.href = "/")}
                        className="w-full bg-gradient-to-r from-emerald-500 to-green-600 text-slate-950 font-bold py-3 rounded-xl"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-white text-lg font-semibold">Preparing your interview...</p>
                    <p className="text-slate-400 text-sm">Generating AI questions based on your profile</p>
                </div>
            </div>
        );
    }

    const totalQuestions = questions.length;
    const isCoding = currentQuestion?.type === "coding";
    const activeLang = LANGUAGES.find((l) => l.id === selectedLang) || LANGUAGES[0];

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col relative">

            {cheatWarning && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-rose-500 text-white font-bold px-5 py-3 rounded-xl shadow-2xl animate-pulse">
                    {cheatWarning}
                </div>
            )}

            {/* TOP BAR */}
            <div className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                            AI Smart Interview
                        </span>
                    </div>
                    <div className="h-5 w-[1px] bg-slate-700" />
                    <p className="text-white font-bold text-sm md:text-base">
                        Question {currentIndex + 1}{" "}
                        <span className="text-slate-400 font-normal">of {totalQuestions}</span>
                    </p>
                    <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-bold uppercase">
                        {currentQuestion?.difficulty || "medium"}
                    </span>
                    <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 text-xs font-bold uppercase">
                        {currentQuestion?.type || "theory"}
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            cheatCount > 0
                                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                        }`}
                    >
                        Violations: {cheatCount}/{CHEAT_THRESHOLD}
                    </span>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">Time Left:</span>
                        <span
                            className={`text-lg font-extrabold ${
                                timeLeft <= 10 ? "text-rose-400 animate-pulse" : "text-emerald-400"
                            }`}
                        >
                            {timeLeft}s
                        </span>
                    </div>
                    <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden hidden md:block">
                        <div
                            className="h-full bg-emerald-500 transition-all duration-500"
                            style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* MAIN LAYOUT */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 max-w-[1600px] w-full mx-auto">

                {/* LEFT */}
                <div className="lg:col-span-8 flex flex-col border-r border-slate-800 min-h-[70vh]">

                    <div className="p-6 border-b border-slate-800">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                                Question {currentIndex + 1}
                            </span>
                            <button
                                onClick={() => speakText(currentQuestion?.question)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
                            >
                                <FaVolumeHigh /> Replay Question
                            </button>
                        </div>

                        <p className="text-xl md:text-2xl text-white font-semibold leading-relaxed">
                            {currentQuestion?.question}
                        </p>

                        {isSpeaking && (
                            <p className="text-xs text-emerald-400 mt-3 font-medium animate-pulse">
                                🔊 AI Interviewer is reading the question...
                            </p>
                        )}
                    </div>

                    <div className="flex-1 flex flex-col p-6 gap-4 min-h-0">
                        <p className="text-sm text-slate-400">
                            {isCoding
                                ? "💻 Write your solution below in any language. Click Submit when done."
                                : "🎤 Tap the mic button and speak your answer, or type it below. Click Submit when done."}
                        </p>

                        {isCoding ? (
                            <div className="flex-1 flex flex-col rounded-xl overflow-hidden border border-slate-800 bg-slate-900 min-h-[380px]">
                                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800 border-b border-slate-700">
                                    <div className="flex items-center gap-2 text-xs text-slate-300 font-mono">
                                        <FaCode className="text-emerald-400" />
                                        solution.{activeLang.ext}
                                    </div>
                                    <select
                                        value={selectedLang}
                                        onChange={handleLanguageChange}
                                        className="bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none"
                                    >
                                        {LANGUAGES.map((lang) => (
                                            <option key={lang.id} value={lang.id}>
                                                {lang.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <textarea
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    spellCheck={false}
                                    className="flex-1 w-full bg-slate-950 text-emerald-200 font-mono text-sm p-5 focus:outline-none resize-none min-h-[320px] leading-relaxed"
                                    placeholder="Write your code here..."
                                />
                            </div>
                        ) : (
                            <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col min-h-[320px]">
                                <textarea
                                    value={transcript}
                                    onChange={handleTranscriptChange}
                                    placeholder="Your answer will appear here as you speak (you can also type)..."
                                    className="flex-1 w-full bg-transparent text-white placeholder-slate-500 focus:outline-none resize-none text-base leading-relaxed"
                                />
                                {isListening && (
                                    <p className="text-xs text-rose-400 font-semibold animate-pulse flex items-center gap-1 mt-2">
                                        🔴 Recording... Speak now
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                            {!isCoding && (
                                <button
                                    onClick={toggleListening}
                                    disabled={isSpeaking || submitting}
                                    className={`flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-base transition shrink-0 ${
                                        isListening
                                            ? "bg-rose-500 text-white animate-pulse"
                                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                                    } disabled:opacity-50`}
                                >
                                    {isListening ? <FaStop /> : <FaMicrophone />}
                                    {isListening ? "Stop Recording" : "Start Speaking"}
                                </button>
                            )}

                            <button
                                onClick={() => handleSubmit(false)}
                                disabled={submitting || (isCoding ? !code.trim() : !transcript.trim())}
                                className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base py-4 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
                            >
                                <FaPaperPlane />
                                {submitting
                                    ? "Submitting..."
                                    : currentIndex + 1 >= totalQuestions
                                    ? "Submit & Finish Interview"
                                    : "Submit & Next Question →"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT */}
                <div className="lg:col-span-4 bg-slate-900/60 p-6 flex flex-col gap-5">

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center">
                        <div className="relative w-32 h-32 mb-4">
                            {isSpeaking && (
                                <span className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping" />
                            )}
                            <div
                                className={`relative w-32 h-32 rounded-full overflow-hidden border-4 shadow-xl transition-all ${
                                    isSpeaking ? "border-emerald-400 scale-105" : "border-slate-700"
                                }`}
                            >
                                <video
                                    ref={videoRef}
                                    src={avatarVideo}
                                    muted
                                    loop
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>

                        <p className="text-sm font-bold text-white text-center">
                            {isSpeaking ? "🔊 AI is reading question..." : "AI Interviewer Ready"}
                        </p>
                        <p className="text-xs text-slate-400 mt-1 text-center truncate max-w-full">
                            {safeData.role}
                        </p>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <FaCamera className="text-slate-400 text-sm" />
                                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                                    Your Camera
                                </span>
                            </div>
                            {cameraOn && (
                                <span className="text-[10px] text-rose-400 font-bold flex items-center gap-1">
                                    <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                                    LIVE · PROCTORED
                                </span>
                            )}
                        </div>

                        <div className="relative rounded-xl overflow-hidden bg-black border border-slate-800 aspect-video">
                            {cameraOn ? (
                                <video
                                    ref={cameraVideoRef}
                                    autoPlay
                                    muted
                                    playsInline
                                    className="w-full h-full object-cover scale-x-[-1]"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                                    {cameraError || "Camera off"}
                                </div>
                            )}

                            <button
                                onClick={() => {
                                    setCameraToggles((t) => t + 1);
                                    if (cameraOn) stopCamera();
                                    else startCamera();
                                }}
                                className="absolute bottom-2 right-2 bg-black/70 hover:bg-black text-white text-xs px-3 py-1 rounded-full border border-slate-700"
                            >
                                {cameraOn ? "Turn Off" : "Start Camera"}
                            </button>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-2">
                            Face &amp; tab activity is monitored. 3 violations will terminate the interview.
                        </p>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                            Interview Progress
                        </p>

                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-slate-300">
                                Question {currentIndex + 1} of {totalQuestions}
                            </span>
                            <span className="text-xs text-emerald-400 font-bold">
                                {Math.round(((currentIndex + 1) / totalQuestions) * 100)}%
                            </span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-emerald-400 to-green-500 transition-all duration-500"
                                style={{
                                    width: `${((currentIndex + 1) / totalQuestions) * 100}%`,
                                }}
                            />
                        </div>

                        <p className="text-xs text-slate-500 mt-4">
                            Mode: <span className="text-slate-300 font-medium">{safeData.mode}</span>
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            Experience: <span className="text-slate-300 font-medium">{safeData.experience}</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Step2Interview;
