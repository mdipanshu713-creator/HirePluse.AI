import React, { useState } from "react";
import axios from "axios";
import { ServerUrl } from "../App";
import { motion, AnimatePresence } from "framer-motion";
import {
    FaUserTie,
    FaBriefcase,
    FaMicrophone,
    FaChartLine,
    FaCloudUploadAlt,
    FaCheckCircle,
    FaMagic,
    FaArrowRight,
    FaSpinner,
    FaFileAlt,
    FaTimes,
} from "react-icons/fa";

function Step1_SetUp({ onStart }) {
    const [role, setRole] = useState("");
    const [experience, setExperience] = useState("");
    const [mode, setMode] = useState("Technical Interview");
    const [resume, setResume] = useState(null);

    const [project, setProject] = useState([]);
    const [skills, setSkills] = useState([]);
    const [resumeText, setResumeText] = useState("");
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisDone, setAnalysisDone] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setResume(file);
            setAnalysisDone(false);
            setProject([]);
            setSkills([]);
            setResumeText("");
        }
    };

    const clearResume = (e) => {
        e.stopPropagation();
        setResume(null);
        setAnalysisDone(false);
        setProject([]);
        setSkills([]);
        setResumeText("");
    };

    const handleUploadResume = async () => {
        if (!resume || analyzing) return;

        setAnalyzing(true);
        const formdata = new FormData();
        formdata.append("resume", resume);

        try {
            const result = await axios.post(
                ServerUrl + "/api/interview/resume",
                formdata,
                { withCredentials: true }
            );

            setRole(result.data.role || "");
            setExperience(result.data.experience || "");
            setProject(result.data.projects || []);
            setSkills(result.data.skills || []);
            setResumeText(result.data.resumeText || "");
            setAnalysisDone(true);
        } catch (error) {
            console.error("Error analyzing resume:", error);
            alert(
                error.response?.data?.message ||
                    "Failed to analyze resume. Please try again."
            );
        } finally {
            setAnalyzing(false);
        }
    };

    const handleStart = () => {
        if (!role.trim() || !experience.trim()) {
            alert("Please enter your role and experience before starting.");
            return;
        }
        if (analyzing) {
            alert("Please wait for resume analysis to finish.");
            return;
        }

        // ✅ Clear any stale saved interview session before starting fresh
        localStorage.removeItem("activeInterviewSession");
        localStorage.removeItem("interviewStep");
        localStorage.removeItem("interviewData");

        setLoading(true);
        try {
            onStart?.({
                role: role.trim(),
                experience: experience.trim(),
                mode,
                resumeText,
                projects: project,
                skills,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 py-8 px-4 md:px-8 flex items-center justify-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-5"
            >
                {/* LEFT: Info Panel */}
                <div className="lg:col-span-2 bg-gradient-to-br from-emerald-950/60 to-slate-900 p-8 md:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
                    <div>
                        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-full mb-6">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            AI Interview Setup
                        </span>

                        <h1 className="text-3xl font-extrabold text-white leading-tight mb-3">
                            Start Your <br />
                            <span className="text-emerald-400">AI Interview</span>
                        </h1>

                        <p className="text-slate-400 text-sm md:text-base leading-relaxed mb-8">
                            Set up your profile in under 30 seconds. Upload your resume
                            and our AI will personalize every question for you.
                        </p>

                        <div className="space-y-3">
                            <div className="flex items-start gap-3 bg-slate-900/70 border border-slate-800 p-4 rounded-2xl">
                                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                                    <FaUserTie />
                                </div>
                                <div>
                                    <p className="font-semibold text-white text-sm">
                                        Choose Role &amp; Experience
                                    </p>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        Questions tailored to your exact profile
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-slate-900/70 border border-slate-800 p-4 rounded-2xl">
                                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                                    <FaMicrophone />
                                </div>
                                <div>
                                    <p className="font-semibold text-white text-sm">
                                        Smart Voice Interview
                                    </p>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        Speak naturally, AI transcribes &amp; scores
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-slate-900/70 border border-slate-800 p-4 rounded-2xl">
                                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                                    <FaChartLine />
                                </div>
                                <div>
                                    <p className="font-semibold text-white text-sm">
                                        Performance Analytics
                                    </p>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        Confidence, clarity &amp; correctness feedback
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-8">
                        Free to use · No credit card required
                    </p>
                </div>

                {/* RIGHT: Form */}
                <div className="lg:col-span-3 p-6 md:p-10 max-h-[88vh] overflow-y-auto">
                    <h2 className="text-2xl font-bold text-white mb-1">
                        Interview Setup
                    </h2>
                    <p className="text-slate-400 text-sm mb-6">
                        Fill in your details or auto-fill by uploading your resume.
                    </p>

                    <div className="space-y-5">
                        {/* Role */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-sm font-semibold text-slate-200">
                                    Your Role <span className="text-rose-400">*</span>
                                </label>
                                {analysisDone && role && (
                                    <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                                        <FaMagic /> Auto-filled from resume
                                    </span>
                                )}
                            </div>
                            <div className="relative">
                                <FaUserTie className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="e.g., Backend & Full-Stack Developer"
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-950/70 border border-slate-700 rounded-xl text-white text-base placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Experience */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-sm font-semibold text-slate-200">
                                    Experience <span className="text-rose-400">*</span>
                                </label>
                                {analysisDone && experience && (
                                    <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                                        <FaMagic /> Auto-filled from resume
                                    </span>
                                )}
                            </div>
                            <div className="relative">
                                <FaBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="e.g., 2 years / Fresher"
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-950/70 border border-slate-700 rounded-xl text-white text-base placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                                    value={experience}
                                    onChange={(e) => setExperience(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Mode */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-200 mb-2">
                                Select Interview Mode
                            </label>
                            <select
                                className="w-full px-4 py-3.5 bg-slate-950/70 border border-slate-700 rounded-xl text-white text-base focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition"
                                value={mode}
                                onChange={(e) => setMode(e.target.value)}
                            >
                                <option value="Technical Interview">
                                    Technical Interview (Theory + Coding)
                                </option>
                                <option value="HR Interview">
                                    HR Interview (Behavioral + Culture Fit)
                                </option>
                                <option value="Behavioral Interview">
                                    Behavioral Interview (STAR Method)
                                </option>
                            </select>
                            <p className="text-xs text-slate-500 mt-1.5">
                                Technical mode includes 5 theory + 5 live coding questions.
                            </p>
                        </div>

                        {/* Resume */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-200 mb-2">
                                Upload Resume{" "}
                                <span className="text-slate-400 font-normal">
                                    (Recommended for personalized questions)
                                </span>
                            </label>

                            {!resume ? (
                                <label className="block border-2 border-dashed border-slate-700 hover:border-emerald-500/60 bg-slate-950/50 rounded-2xl p-6 text-center cursor-pointer transition">
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                    <FaCloudUploadAlt className="text-4xl text-emerald-400 mx-auto mb-2" />
                                    <p className="text-white font-semibold text-base">
                                        Click to upload resume
                                    </p>
                                    <p className="text-slate-400 text-xs mt-1">
                                        Supports PDF, DOC, DOCX · Max 5MB
                                    </p>
                                </label>
                            ) : (
                                <div className="bg-slate-950/70 border border-slate-700 rounded-2xl p-4 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                                            <FaFileAlt />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-white font-semibold text-sm truncate">
                                                {resume.name}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                {(resume.size / 1024).toFixed(0)} KB
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={clearResume}
                                        className="text-slate-400 hover:text-rose-400 p-2 rounded-lg hover:bg-rose-500/10 transition"
                                        title="Remove resume"
                                    >
                                        <FaTimes />
                                    </button>
                                </div>
                            )}

                            {resume && !analysisDone && (
                                <button
                                    onClick={handleUploadResume}
                                    disabled={analyzing}
                                    className="w-full mt-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-bold py-3 rounded-xl text-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {analyzing ? (
                                        <>
                                            <FaSpinner className="animate-spin" />
                                            Analyzing your resume with AI...
                                        </>
                                    ) : (
                                        <>
                                            <FaMagic />
                                            Analyze Resume &amp; Auto-fill Details
                                        </>
                                    )}
                                </button>
                            )}
                        </div>

                        {/* Analysis Result */}
                        <AnimatePresence>
                            {analysisDone && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-emerald-500/[0.06] border border-emerald-500/30 rounded-2xl p-5 max-h-60 overflow-y-auto"
                                >
                                    <div className="flex items-center gap-2 mb-3">
                                        <FaCheckCircle className="text-emerald-400 text-base" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                                            Resume Analyzed Successfully
                                        </h3>
                                    </div>

                                    {project.length > 0 && (
                                        <div className="mb-3">
                                            <p className="text-[11px] uppercase text-slate-400 font-semibold mb-1">
                                                Projects Found
                                            </p>
                                            <ul className="list-disc list-inside text-sm text-slate-200 space-y-0.5">
                                                {project.map((proj, index) => (
                                                    <li key={index} className="truncate">
                                                        {proj}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {skills.length > 0 && (
                                        <div>
                                            <p className="text-[11px] uppercase text-slate-400 font-semibold mb-1.5">
                                                Skills Detected
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {skills.map((skill, index) => (
                                                    <span
                                                        key={index}
                                                        className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-medium px-2 py-0.5 rounded-md"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Start Button */}
                        <button
                            onClick={handleStart}
                            disabled={loading || analyzing}
                            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-extrabold text-base py-4 rounded-xl transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                "Starting Interview..."
                            ) : (
                                <>
                                    Start Interview <FaArrowRight />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

export default Step1_SetUp;