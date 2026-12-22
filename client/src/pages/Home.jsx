import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import {
    FaRobot,
    FaMicrophone,
    FaClock,
    FaArrowRight,
    FaChartLine,
    FaFilePdf,
    FaFileLines,
    FaClockRotateLeft,
    FaUserTie,
    FaLaptopCode,
    FaBrain,
    FaCoins,
    FaBolt,
    FaShieldHalved,
    FaWandMagicSparkles,
    FaTrophy,
} from "react-icons/fa6";

import hrImg from "../assets/HR.png";
import resumeImg from "../assets/resume.png";
import pdfImg from "../assets/pdf.png";
import techImg from "../assets/tech.png";
import creditImg from "../assets/credit.png";
import Footer from "../components/Footer";
import AuthModal from "../components/AuthModel";
import { ServerUrl } from "../App";

const INTERVIEW_COST = 50;

const FEATURES = [
    {
        icon: <FaRobot size={22} />,
        title: "Dynamic Role Setup",
        text: "Select your target role and experience level. The AI instantly adapts difficulty and question bank to your profile.",
        color: "from-emerald-400 to-green-600",
    },
    {
        icon: <FaMicrophone size={22} />,
        title: "Voice-to-Text Analysis",
        text: "Speak naturally. Our engine transcribes your answers in real time, analyzing tone, confidence, and accuracy.",
        color: "from-cyan-400 to-blue-600",
    },
    {
        icon: <FaClock size={22} />,
        title: "Real-Time Scoring",
        text: "Experience real interview pressure with a built-in timer and instant performance scores after every session.",
        color: "from-amber-400 to-orange-600",
    },
];

const ADVANCED_FEATURES = [
    {
        image: hrImg,
        icon: <FaChartLine size={18} />,
        title: "AI Answer Evaluation",
        text: "Scores communication, technical accuracy, and confidence with natural human-like feedback.",
    },
    {
        image: resumeImg,
        icon: <FaFileLines size={18} />,
        title: "Resume Based Interview",
        text: "Project-specific and skill-focused questions generated directly from your uploaded resume.",
    },
    {
        image: pdfImg,
        icon: <FaFilePdf size={18} />,
        title: "Downloadable PDF Report",
        text: "Detailed strengths, weaknesses, voice metrics, and improvement insights after each round.",
    },
    {
        image: techImg,
        icon: <FaClockRotateLeft size={18} />,
        title: "History & Analytics",
        text: "Track progress across roles with performance graphs and topic-wise breakdown.",
    },
];

const INTERVIEW_MODES = [
    {
        icon: <FaUserTie size={20} />,
        title: "HR Interview Mode",
        text: "Behavioral, communication, and culture-fit evaluation with real HR questions.",
        img: hrImg,
    },
    {
        icon: <FaLaptopCode size={20} />,
        title: "Technical Mode",
        text: "Deep technical questioning with 5 theory + 5 live coding questions in multiple languages.",
        img: techImg,
    },
    {
        icon: <FaBrain size={20} />,
        title: "Live Camera & Confidence",
        text: "Real-time webcam proctoring with voice tone and confidence insights.",
        img: resumeImg,
    },
    {
        icon: <FaCoins size={20} />,
        title: "Credits System",
        text: "Unlock premium interview sessions and advanced analytics easily.",
        img: creditImg,
    },
];

const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

function Home() {
    const navigate = useNavigate();
    const userData = useSelector((state) => state.user?.userData);

    const [recentInterviews, setRecentInterviews] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [showAuth, setShowAuth] = useState(false);

    const credits = userData?.credits ?? 0;
    const interviewsLeft = Math.floor(credits / INTERVIEW_COST);

    // ✅ Auth + Credits guarded start
    const handleStartInterview = () => {
        if (!userData) {
            setShowAuth(true);
            return;
        }
        if (credits < INTERVIEW_COST) {
            const go = window.confirm(
                `You need ${INTERVIEW_COST} credits to start an interview.\nYour balance: ${credits} credits.\n\nGo to Credits page?`
            );
            if (go) navigate("/credits");
            return;
        }
        navigate("/interview");
    };

    useEffect(() => {
        if (!userData) return;

        const fetchRecent = async () => {
            setLoadingHistory(true);
            try {
                const res = await axios.get(
                    `${ServerUrl}/api/interview/history`,
                    { withCredentials: true }
                );
                const list = res.data.interviews || [];
                setRecentInterviews(list.slice(0, 3));
            } catch (err) {
                console.warn("Could not load recent interviews:", err?.message);
            } finally {
                setLoadingHistory(false);
            }
        };

        fetchRecent();
    }, [userData]);

    const getScoreColor = (score) => {
        const s = Number(score) || 0;
        if (s >= 7) return "text-emerald-400";
        if (s >= 4) return "text-amber-400";
        return "text-rose-400";
    };

    const getScoreBg = (score) => {
        const s = Number(score) || 0;
        if (s >= 7) return "bg-emerald-500/15 border-emerald-500/30";
        if (s >= 4) return "bg-amber-500/15 border-amber-500/30";
        return "bg-rose-500/15 border-rose-500/30";
    };

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="w-full min-h-screen bg-[#070b0a] relative flex flex-col items-center pt-28 px-4 pb-20 overflow-x-hidden">
            {/* Background Orbs */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-emerald-500/20 rounded-full blur-[140px] animate-pulse" />
                <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-green-500/15 rounded-full blur-[140px] animate-pulse delay-1000" />
                <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[120px] animate-pulse delay-700" />
            </div>

            {/* Top Badge */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-xs md:text-sm font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-4 py-1.5 rounded-full mb-8 backdrop-blur-md z-10"
            >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                AI-Powered Smart Interview Platform
            </motion.div>

            {/* Hero Headline */}
            <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6 }}
                className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-center text-white leading-[1.08] max-w-4xl tracking-tight z-10"
            >
                Master Your Next <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-green-400 to-teal-300">
                    Tech Interview
                </span>
            </motion.h1>

            {userData?.name && (
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-emerald-400/90 mt-4 text-sm font-medium z-10"
                >
                    👋 Welcome back, {userData.name}
                </motion.p>
            )}

            <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="text-slate-400 text-center max-w-2xl mt-6 mb-10 text-base md:text-lg z-10 leading-relaxed"
            >
                Practice hyper-realistic mock interviews with a live AI avatar, voice recognition,
                live camera proctoring, and multi-language code editor — all in your browser.
            </motion.p>

            {/* Start Interview CTA */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="flex flex-col items-center gap-3 mb-16 z-10"
            >
                <button
                    type="button"
                    onClick={handleStartInterview}
                    className="group relative flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-400 to-green-500 text-slate-950 px-12 py-5 rounded-2xl font-extrabold text-lg hover:from-emerald-300 hover:to-green-400 transition-all shadow-[0_0_40px_rgba(16,185,129,0.45)] hover:shadow-[0_0_60px_rgba(16,185,129,0.75)] hover:-translate-y-1"
                >
                    Start Interview
                    <FaArrowRight className="text-base group-hover:translate-x-1.5 transition-transform" />
                </button>

                {/* ✅ Credits-aware subtext */}
                <p className="text-xs text-slate-500">
                    {!userData
                        ? "Sign in required · 500 free credits on first login"
                        : credits < INTERVIEW_COST
                        ? `Need ${INTERVIEW_COST} credits · You have ${credits}`
                        : `${credits} credits · ${interviewsLeft} interview${interviewsLeft !== 1 ? "s" : ""} left`}
                </p>

                {userData && credits < INTERVIEW_COST && (
                    <button
                        onClick={() => navigate("/credits")}
                        className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline"
                    >
                        Recharge credits →
                    </button>
                )}
            </motion.div>

            {/* Stat Badges */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="flex flex-wrap justify-center gap-4 mb-20 z-10"
            >
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-xs text-slate-300">
                    <FaBolt className="text-emerald-400" /> Instant AI Feedback
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-xs text-slate-300">
                    <FaShieldHalved className="text-emerald-400" /> Live Camera Proctoring
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-xs text-slate-300">
                    <FaWandMagicSparkles className="text-emerald-400" /> 5+ Coding Languages
                </div>
            </motion.div>

            {/* RECENT INTERVIEWS */}
            {userData && (
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-6xl mb-24 z-10"
                >
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
                                Your Progress
                            </span>
                            <h2 className="text-2xl md:text-4xl font-extrabold text-white mt-1">
                                Recent <span className="text-emerald-400">Interviews</span>
                            </h2>
                        </div>

                        {recentInterviews.length > 0 && (
                            <button
                                onClick={() => navigate("/history")}
                                className="hidden sm:flex items-center gap-2 text-sm font-semibold text-emerald-300 hover:text-emerald-200 transition"
                            >
                                View All History <FaArrowRight size={12} />
                            </button>
                        )}
                    </div>

                    {loadingHistory && (
                        <div className="bg-white/[0.03] border border-white/[0.08] rounded-3xl p-10 text-center">
                            <p className="text-slate-400 text-sm">Loading your recent interviews...</p>
                        </div>
                    )}

                    {!loadingHistory && recentInterviews.length === 0 && (
                        <div className="bg-white/[0.03] border border-white/[0.08] rounded-3xl p-10 text-center">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto mb-4 text-xl">
                                <FaTrophy />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-1">
                                No interviews completed yet
                            </h3>
                            <p className="text-slate-400 text-sm mb-5">
                                Start your first AI mock interview and your scores will appear here.
                            </p>
                            <button
                                onClick={handleStartInterview}
                                className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 px-5 py-2.5 rounded-xl text-sm font-semibold transition"
                            >
                                Start First Interview <FaArrowRight size={12} />
                            </button>
                        </div>
                    )}

                    {!loadingHistory && recentInterviews.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {recentInterviews.map((iv) => (
                                <motion.div
                                    key={iv._id}
                                    whileHover={{ y: -4 }}
                                    onClick={() => navigate(`/report/${iv._id}`)}
                                    className="cursor-pointer bg-white/[0.03] border border-white/[0.08] hover:border-emerald-500/40 rounded-2xl p-5 backdrop-blur-xl transition-all"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                            {iv.mode}
                                        </span>
                                        <span className="text-[11px] text-slate-500">
                                            {formatDate(iv.createdAt)}
                                        </span>
                                    </div>

                                    <h3 className="text-white font-bold text-base truncate mb-1">
                                        {iv.role}
                                    </h3>
                                    <p className="text-slate-400 text-xs truncate mb-4">
                                        {iv.experience}
                                    </p>

                                    <div className="flex items-center justify-between">
                                        <div
                                            className={`px-3 py-1.5 rounded-xl border ${getScoreBg(
                                                iv.finalScore
                                            )}`}
                                        >
                                            <span
                                                className={`text-xl font-extrabold ${getScoreColor(
                                                    iv.finalScore
                                                )}`}
                                            >
                                                {Number(iv.finalScore || 0).toFixed(1)}
                                            </span>
                                            <span className="text-[10px] text-slate-400 ml-1">
                                                /10
                                            </span>
                                        </div>

                                        <div className="text-right text-[11px] text-slate-400">
                                            <p>
                                                {iv.answeredQuestions}/{iv.totalQuestions} answered
                                            </p>
                                            <p className="text-emerald-400 font-semibold mt-0.5">
                                                View Report →
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {recentInterviews.length > 0 && (
                        <button
                            onClick={() => navigate("/history")}
                            className="sm:hidden mt-4 w-full flex items-center justify-center gap-2 text-sm font-semibold text-emerald-300 bg-white/5 border border-white/10 py-3 rounded-xl"
                        >
                            View All History <FaArrowRight size={12} />
                        </button>
                    )}
                </motion.div>
            )}

            {/* Feature Cards */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl z-10"
            >
                {FEATURES.map((feature, index) => (
                    <motion.div
                        key={index}
                        variants={itemVariants}
                        className="group relative bg-white/[0.03] border border-white/[0.08] hover:border-emerald-500/40 rounded-3xl p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div
                            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-slate-950 mb-6 shadow-lg group-hover:scale-110 transition-transform`}
                        >
                            {feature.icon}
                        </div>
                        <h3 className="font-bold text-white text-xl mb-2">
                            {feature.title}
                        </h3>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            {feature.text}
                        </p>
                    </motion.div>
                ))}
            </motion.div>

            {/* Advanced Capabilities */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-6xl mt-32 z-10 flex flex-col items-center"
            >
                <div className="text-center mb-14">
                    <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
                        Capabilities
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mt-2">
                        Advanced AI <span className="text-emerald-400">Features</span>
                    </h2>
                    <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base mt-4">
                        Built with modern LLMs, real-time voice, and computer vision to feel like a
                        real interview room.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                    {ADVANCED_FEATURES.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className="bg-white/[0.03] border border-white/[0.08] hover:border-emerald-500/40 rounded-3xl p-8 backdrop-blur-xl flex flex-col md:flex-row items-center gap-6 group hover:-translate-y-1 transition-all"
                        >
                            <div className="w-full md:w-1/3 flex justify-center">
                                <img
                                    src={feature.image}
                                    alt={feature.title}
                                    className="w-28 h-28 md:w-36 md:h-36 object-contain group-hover:scale-110 transition-transform duration-300"
                                />
                            </div>
                            <div className="w-full md:w-2/3 text-center md:text-left">
                                <div className="flex items-center justify-center md:justify-start gap-2 mb-3">
                                    <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                        {feature.icon}
                                    </div>
                                    <h3 className="font-bold text-white text-xl">
                                        {feature.title}
                                    </h3>
                                </div>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    {feature.text}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* Interview Modes */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-6xl mt-32 z-10 flex flex-col items-center"
            >
                <div className="text-center mb-14">
                    <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
                        Modes
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mt-2">
                        Multiple Interview <span className="text-emerald-400">Modes</span>
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                    {INTERVIEW_MODES.map((mode, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className="bg-white/[0.03] border border-white/[0.08] hover:border-emerald-500/40 rounded-3xl p-8 backdrop-blur-xl flex flex-col md:flex-row items-center gap-6 group hover:-translate-y-1 transition-all"
                        >
                            <div className="w-full md:w-2/3 text-center md:text-left">
                                <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
                                    <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                        {mode.icon}
                                    </div>
                                    <h3 className="font-bold text-white text-xl">
                                        {mode.title}
                                    </h3>
                                </div>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    {mode.text}
                                </p>
                            </div>
                            <div className="w-full md:w-1/3 flex justify-center">
                                <img
                                    src={mode.img}
                                    alt={mode.title}
                                    className="w-24 h-24 object-contain group-hover:scale-110 transition-transform duration-300"
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            <Footer />

            {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
        </div>
    );
}

export default Home;