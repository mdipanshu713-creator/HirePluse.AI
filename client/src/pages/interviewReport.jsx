import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import {
    FaClockRotateLeft,
    FaArrowRight,
    FaHouse,
    FaTrophy,
    FaBrain,
    FaMicrophone,
    FaBullseye,
    FaRotateRight,
    FaSpinner,
} from "react-icons/fa6";
import { ServerUrl } from "../App";

function InterviewReport() {
    const navigate = useNavigate();
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchHistory = async () => {
            setLoading(true);
            try {
                const res = await axios.get(
                    `${ServerUrl}/api/interview/history`,
                    { withCredentials: true }
                );
                setInterviews(res.data.interviews || []);
            } catch (err) {
                console.error("History error:", err);
                setError("Failed to load your interview history.");
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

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

    const getScoreLabel = (score) => {
        const s = Number(score) || 0;
        if (s >= 8) return "Excellent";
        if (s >= 6) return "Good";
        if (s >= 4) return "Average";
        return "Needs Improvement";
    };

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="min-h-screen bg-slate-950 pb-16">
            {/* Sticky Top Navbar */}
            <div className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
                <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/")}
                        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
                    >
                        <FaHouse size={14} /> Back to Home
                    </button>

                    <button
                        onClick={() => navigate("/interview")}
                        className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-bold text-sm px-5 py-2.5 rounded-xl transition"
                    >
                        <FaRotateRight size={13} /> Start New Interview
                    </button>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 pt-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full mb-4">
                        <FaClockRotateLeft size={12} /> Past Results
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-white">
                        Your Interview{" "}
                        <span className="text-emerald-400">History</span>
                    </h1>
                    <p className="text-slate-400 text-sm md:text-base mt-2">
                        Review all your past AI interview sessions and track your progress.
                    </p>
                </motion.div>

                {/* Loading */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-24">
                        <FaSpinner className="animate-spin text-emerald-400 text-3xl mb-3" />
                        <p className="text-slate-400 text-sm">Loading your past interviews...</p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-6 text-center">
                        <p className="text-rose-300 text-sm">{error}</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && interviews.length === 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto mb-4 text-2xl">
                            📊
                        </div>
                        <h2 className="text-xl font-bold text-white mb-2">
                            No Interviews Yet
                        </h2>
                        <p className="text-slate-400 text-sm mb-6 max-w-md mx-auto">
                            You haven't completed any AI interviews yet. Start your first
                            mock interview to track your progress.
                        </p>
                        <button
                            onClick={() => navigate("/interview")}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-bold px-6 py-3 rounded-xl transition"
                        >
                            Start First Interview <FaArrowRight />
                        </button>
                    </div>
                )}

                {/* Interview List */}
                {!loading && !error && interviews.length > 0 && (
                    <div className="grid grid-cols-1 gap-4">
                        {interviews.map((iv, index) => (
                            <motion.div
                                key={iv._id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => navigate(`/report/${iv._id}`)}
                                className="group bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-6 cursor-pointer transition-all hover:-translate-y-0.5"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase">
                                                {iv.mode}
                                            </span>
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                                                    iv.status === "Completed"
                                                        ? "bg-emerald-500/15 text-emerald-300"
                                                        : "bg-amber-500/15 text-amber-300"
                                                }`}
                                            >
                                                {iv.status}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {formatDate(iv.createdAt)}
                                            </span>
                                        </div>

                                        <h3 className="text-lg font-bold text-white mb-1">
                                            {iv.role}
                                        </h3>
                                        <p className="text-slate-400 text-sm">
                                            {iv.experience} · {iv.answeredQuestions}/{iv.totalQuestions} answered
                                        </p>

                                        <div className="flex flex-wrap gap-2 mt-3">
                                            <span className="text-xs text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1">
                                                <FaBrain className="text-blue-400" />
                                                Conf: {iv.confidence}/10
                                            </span>
                                            <span className="text-xs text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1">
                                                <FaMicrophone className="text-purple-400" />
                                                Comm: {iv.communication}/10
                                            </span>
                                            <span className="text-xs text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1">
                                                <FaBullseye className="text-emerald-400" />
                                                Correct: {iv.correctness}/10
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div
                                            className={`flex flex-col items-center px-5 py-3 rounded-2xl border ${getScoreBg(
                                                iv.finalScore
                                            )}`}
                                        >
                                            <span
                                                className={`text-2xl font-extrabold ${getScoreColor(
                                                    iv.finalScore
                                                )}`}
                                            >
                                                {Number(iv.finalScore || 0).toFixed(1)}
                                            </span>
                                            <span className="text-[10px] text-slate-400 uppercase font-semibold">
                                                {getScoreLabel(iv.finalScore)}
                                            </span>
                                        </div>

                                        <div className="w-10 h-10 rounded-full bg-slate-800 group-hover:bg-emerald-500/20 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 transition">
                                            <FaArrowRight />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default InterviewReport;