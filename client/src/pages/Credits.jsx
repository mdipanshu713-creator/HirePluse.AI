import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { motion } from "framer-motion";
import { FaCoins, FaArrowRight, FaHouse, FaCheck, FaSpinner } from "react-icons/fa6";
import { ServerUrl } from "../App";
import { setUserData } from "../redux/userSlice";

const PLANS = [
    { credits: 500, price: 199, label: "Starter", desc: "Perfect for a few practice interviews", highlight: false },
    { credits: 1500, price: 499, label: "Pro", desc: "Best value for serious candidates", highlight: true },
    { credits: 5000, price: 1299, label: "Elite", desc: "Unlimited interview prep for teams", highlight: false },
];

function Credits() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const userData = useSelector((state) => state.user?.userData);

    const [credits, setCredits] = useState(userData?.credits || 0);
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");

    useEffect(() => {
        const fetchCredits = async () => {
            try {
                const res = await axios.get(`${ServerUrl}/api/credits`, { withCredentials: true });
                setCredits(res.data.credits || 0);
            } catch (err) {
                console.log("Credit fetch error:", err?.message);
            }
        };
        fetchCredits();
    }, []);

    const handleRecharge = async (plan) => {
        setLoading(true);
        setSuccessMsg("");
        try {
            const res = await axios.post(
                `${ServerUrl}/api/credits/add`,
                { amount: plan.credits },
                { withCredentials: true }
            );
            setCredits(res.data.credits);
            setSuccessMsg(`✅ ${plan.credits} credits added! New balance: ${res.data.credits}`);
            if (userData) {
                dispatch(setUserData({ ...userData, credits: res.data.credits }));
            }
        } catch (err) {
            alert(err.response?.data?.message || "Failed to add credits.");
        } finally {
            setLoading(false);
        }
    };

    const INTERVIEW_COST = 50;
    const interviewsLeft = Math.floor(credits / INTERVIEW_COST);

    return (
        <div className="min-h-screen bg-slate-950 pb-16">
            <div className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
                <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/")}
                        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
                    >
                        <FaHouse size={14} /> Back to Home
                    </button>
                    <div className="flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 px-4 py-2 rounded-full">
                        <FaCoins className="text-emerald-400" />
                        <span className="text-white font-bold text-sm">{credits}</span>
                        <span className="text-emerald-300 text-xs">credits</span>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 pt-10">
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full mb-4">
                        <FaCoins size={12} /> Credits &amp; Recharge
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold text-white">
                        Buy More <span className="text-emerald-400">Credits</span>
                    </h1>
                    <p className="text-slate-400 text-sm md:text-base mt-3 max-w-2xl mx-auto">
                        Each AI interview uses <span className="text-emerald-400 font-bold">{INTERVIEW_COST} credits</span>.
                        Your balance: <span className="text-white font-bold">{credits}</span> credits —
                        enough for <span className="text-emerald-400 font-bold">{interviewsLeft} interview{interviewsLeft !== 1 ? "s" : ""}</span>.
                    </p>
                </motion.div>

                {successMsg && (
                    <div className="mb-8 max-w-2xl mx-auto bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 text-center">
                        <p className="text-emerald-300 text-sm font-semibold">{successMsg}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {PLANS.map((plan, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={`relative rounded-3xl p-8 border ${
                                plan.highlight
                                    ? "bg-gradient-to-b from-emerald-500/15 to-transparent border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.25)]"
                                    : "bg-slate-900 border-slate-800"
                            }`}
                        >
                            {plan.highlight && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 text-xs font-bold px-3 py-1 rounded-full">
                                    MOST POPULAR
                                </div>
                            )}
                            <h3 className="text-xl font-bold text-white mb-1">{plan.label}</h3>
                            <p className="text-slate-400 text-sm mb-6">{plan.desc}</p>
                            <div className="flex items-baseline gap-2 mb-6">
                                <span className="text-4xl font-extrabold text-emerald-400">{plan.credits}</span>
                                <span className="text-slate-400 text-sm">credits</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                <li className="flex items-center gap-2 text-sm text-slate-300">
                                    <FaCheck className="text-emerald-400" size={12} />
                                    {Math.floor(plan.credits / INTERVIEW_COST)} interviews
                                </li>
                                <li className="flex items-center gap-2 text-sm text-slate-300">
                                    <FaCheck className="text-emerald-400" size={12} />
                                    All modes (HR / Tech / Behavioral)
                                </li>
                                <li className="flex items-center gap-2 text-sm text-slate-300">
                                    <FaCheck className="text-emerald-400" size={12} />
                                    Voice + Camera + PDF reports
                                </li>
                            </ul>
                            <div className="mb-6">
                                <p className="text-slate-400 text-xs mb-1">Price</p>
                                <p className="text-2xl font-bold text-white">₹{plan.price}</p>
                            </div>
                            <button
                                onClick={() => handleRecharge(plan)}
                                disabled={loading}
                                className={`w-full flex items-center justify-center gap-2 font-bold py-3.5 rounded-xl transition ${
                                    plan.highlight
                                        ? "bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950"
                                        : "bg-white/10 hover:bg-white/20 text-white"
                                } disabled:opacity-50`}
                            >
                                {loading ? <FaSpinner className="animate-spin" /> : <>Add {plan.credits} Credits <FaArrowRight size={12} /></>}
                            </button>
                        </motion.div>
                    ))}
                </div>

                <p className="text-xs text-slate-500 text-center mt-12 max-w-xl mx-auto">
                    💡 Demo credit system — clicking "Add Credits" instantly adds credits to your account.
                </p>
            </div>
        </div>
    );
}

export default Credits;