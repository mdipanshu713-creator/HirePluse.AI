import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaChartLine,
    FaMicrophone,
    FaBrain,
    FaBullseye,
    FaRotateRight,
    FaHouse,
    FaFileArrowDown,
    FaCircleCheck,
    FaLightbulb,
    FaTrophy,
} from "react-icons/fa6";
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
} from "chart.js";
import { Radar, Bar } from "react-chartjs-2";
import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement
);

function Step3Report({ interviewData }) {
    const navigate = useNavigate();
    const reportRef = useRef(null);
    const [downloading, setDownloading] = useState(false);

    if (!interviewData) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-950">
                <div className="text-center bg-slate-900 border border-slate-800 rounded-3xl p-10 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto mb-4 text-2xl">
                        📊
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">No Report Found</h2>
                    <p className="text-slate-400 text-sm mb-6">
                        Complete an interview to see your detailed performance report.
                    </p>
                    <button
                        onClick={() => navigate("/interview")}
                        className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-bold py-3 rounded-xl transition"
                    >
                        Start New Interview
                    </button>
                </div>
            </div>
        );
    }

    const {
        role,
        experience,
        mode,
        finalScore = 0,
        confidence = 0,
        communication = 0,
        correctness = 0,
        questionWiseScore = [],
    } = interviewData;

    const safeNum = (n) => {
        const v = Number(n);
        return Number.isFinite(v) ? v : 0;
    };

    const getScoreColor = (score) => {
        const s = safeNum(score);
        if (s >= 7) return "text-emerald-400";
        if (s >= 4) return "text-amber-400";
        return "text-rose-400";
    };

    const getScoreBg = (score) => {
        const s = safeNum(score);
        if (s >= 7) return "bg-emerald-500/15 border-emerald-500/30";
        if (s >= 4) return "bg-amber-500/15 border-amber-500/30";
        return "bg-rose-500/15 border-rose-500/30";
    };

    const getScoreLabel = (score) => {
        const s = safeNum(score);
        if (s >= 8) return "Excellent";
        if (s >= 6) return "Good";
        if (s >= 4) return "Average";
        return "Needs Improvement";
    };

    const getFriendlySummary = () => {
        const c = safeNum(confidence);
        const cm = safeNum(communication);
        const cr = safeNum(correctness);
        const strengths = [];
        const improvements = [];
        if (c >= 7) strengths.push("strong confidence");
        else improvements.push("confidence");
        if (cm >= 7) strengths.push("clear communication");
        else improvements.push("communication");
        if (cr >= 7) strengths.push("solid technical accuracy");
        else improvements.push("technical depth");

        if (strengths.length && improvements.length) {
            return `You showed ${strengths.join(" and ")}, and there's room to improve ${improvements.join(" and ")}.`;
        }
        if (strengths.length) {
            return `Great work! You demonstrated ${strengths.join(" and ")}.`;
        }
        return `Focus on improving ${improvements.join(", ")} in your next practice round.`;
    };

    const getTypeLabel = (type) => {
        if (type === "coding") return "💻 Coding";
        if (type === "hr") return "🤝 HR";
        if (type === "behavioral") return "🎯 Behavioral";
        return "📝 Theory";
    };

    /* ---------------- Chart Data ---------------- */

    const radarData = {
        labels: ["Confidence", "Communication", "Correctness", "Overall"],
        datasets: [
            {
                label: "Your Score",
                data: [
                    safeNum(confidence),
                    safeNum(communication),
                    safeNum(correctness),
                    safeNum(finalScore),
                ],
                backgroundColor: "rgba(16, 185, 129, 0.25)",
                borderColor: "rgba(16, 185, 129, 1)",
                borderWidth: 2,
                pointBackgroundColor: "rgba(16, 185, 129, 1)",
                pointBorderColor: "#fff",
                pointRadius: 5,
            },
        ],
    };

    const radarOptions = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            r: {
                beginAtZero: true,
                max: 10,
                ticks: { stepSize: 2, color: "#64748b", backdropColor: "transparent" },
                grid: { color: "rgba(148,163,184,0.15)" },
                pointLabels: { color: "#cbd5e1", font: { size: 12, weight: "bold" } },
            },
        },
        plugins: { legend: { display: false } },
    };

    const barData = {
        labels: questionWiseScore.map((_, i) => `Q${i + 1}`),
        datasets: [
            {
                label: "Score",
                data: questionWiseScore.map((q) => safeNum(q.score)),
                backgroundColor: questionWiseScore.map((q) => {
                    const s = safeNum(q.score);
                    if (s >= 7) return "rgba(16, 185, 129, 0.85)";
                    if (s >= 4) return "rgba(245, 158, 11, 0.85)";
                    return "rgba(244, 63, 94, 0.85)";
                }),
                borderRadius: 8,
                borderSkipped: false,
            },
        ],
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,
                max: 10,
                ticks: { stepSize: 2, color: "#64748b" },
                grid: { color: "rgba(148,163,184,0.12)" },
            },
            x: {
                ticks: { color: "#94a3b8" },
                grid: { display: false },
            },
        },
        plugins: { legend: { display: false } },
    };

    /* ---------------- PDF Download ---------------- */

    const handleDownloadPDF = async () => {
        if (!reportRef.current || downloading) return;
        setDownloading(true);

        try {
            const canvas = await html2canvas(reportRef.current, {
                scale: 2,
                useCORS: true,
                backgroundColor: "#f8fafc",
            });

            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("p", "mm", "a4");
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            const imgWidth = pageWidth - 20;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = 10;

            pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
            heightLeft -= pageHeight - 20;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight + 10;
                pdf.addPage();
                pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
                heightLeft -= pageHeight - 20;
            }

            pdf.save(
                `Interview-Report-${role || "Candidate"}-${new Date()
                    .toISOString()
                    .slice(0, 10)}.pdf`
            );
        } catch (err) {
            console.error("PDF generation error:", err);
            alert("Failed to generate PDF. Please try again.");
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 pb-16">
            {/* Sticky Top Bar */}
            <div className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
                <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/")}
                        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
                    >
                        <FaHouse size={14} /> Back to Home
                    </button>

                    <button
                        onClick={handleDownloadPDF}
                        disabled={downloading}
                        className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-bold text-sm px-5 py-2.5 rounded-xl transition disabled:opacity-50"
                    >
                        <FaFileArrowDown />
                        {downloading ? "Generating PDF..." : "Download PDF"}
                    </button>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 pt-8">

                {/* ===================== LIGHT PDF-EXPORTABLE REPORT ===================== */}
                <div
                    ref={reportRef}
                    className="bg-white rounded-3xl shadow-2xl p-6 md:p-10 text-slate-800"
                >
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full mb-3">
                            <FaCircleCheck /> Interview Completed
                        </div>
                        <h1 className="text-3xl font-extrabold text-slate-900">
                            Interview Report
                        </h1>
                        {(role || mode) && (
                            <p className="text-slate-500 text-sm mt-2">
                                {role} {experience ? `• ${experience}` : ""}{" "}
                                {mode ? `• ${mode}` : ""}
                            </p>
                        )}
                    </div>

                    {/* Overall Score Card */}
                    <div className="bg-slate-50 rounded-2xl p-6 md:p-8 mb-6 flex flex-col md:flex-row items-center gap-6 border border-slate-200">
                        <div className="flex-shrink-0 text-center">
                            <div
                                className={`w-32 h-32 rounded-full flex items-center justify-center border-8 ${
                                    safeNum(finalScore) >= 7
                                        ? "bg-emerald-100 border-emerald-500"
                                        : safeNum(finalScore) >= 4
                                        ? "bg-amber-100 border-amber-500"
                                        : "bg-rose-100 border-rose-500"
                                }`}
                            >
                                <span
                                    className={`text-4xl font-extrabold ${
                                        safeNum(finalScore) >= 7
                                            ? "text-emerald-600"
                                            : safeNum(finalScore) >= 4
                                            ? "text-amber-600"
                                            : "text-rose-600"
                                    }`}
                                >
                                    {safeNum(finalScore).toFixed(1)}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-2">out of 10</p>
                        </div>

                        <div className="flex-1 text-center md:text-left">
                            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
                                {getScoreLabel(finalScore)}
                            </h2>
                            <p className="text-slate-600 text-sm leading-relaxed">
                                {getFriendlySummary()}
                            </p>
                            <p className="text-xs text-slate-400 mt-3">
                                Completed {questionWiseScore.length} question
                                {questionWiseScore.length !== 1 ? "s" : ""}
                            </p>
                        </div>
                    </div>

                    {/* Metric Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <MetricCard
                            icon={<FaBrain />}
                            label="Confidence"
                            value={confidence}
                        />
                        <MetricCard
                            icon={<FaMicrophone />}
                            label="Communication"
                            value={communication}
                        />
                        <MetricCard
                            icon={<FaBullseye />}
                            label="Correctness"
                            value={correctness}
                        />
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="bg-slate-900 rounded-2xl p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <FaChartLine className="text-emerald-400" />
                                <h3 className="text-base font-bold text-white">Skill Radar</h3>
                            </div>
                            <div className="h-64">
                                <Radar data={radarData} options={radarOptions} />
                            </div>
                        </div>

                        <div className="bg-slate-900 rounded-2xl p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <FaChartLine className="text-emerald-400" />
                                <h3 className="text-base font-bold text-white">
                                    Question-wise Scores
                                </h3>
                            </div>
                            <div className="h-64">
                                {questionWiseScore.length > 0 ? (
                                    <Bar data={barData} options={barOptions} />
                                ) : (
                                    <p className="text-slate-400 text-sm text-center mt-20">
                                        No question data
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Question-wise Breakdown */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6">
                        <div className="flex items-center gap-2 mb-5">
                            <FaTrophy className="text-emerald-600" />
                            <h3 className="text-lg font-bold text-slate-900">
                                Question-wise Breakdown
                            </h3>
                        </div>

                        {questionWiseScore.length === 0 ? (
                            <p className="text-slate-500 text-sm">No questions found.</p>
                        ) : (
                            <div className="space-y-4">
                                {questionWiseScore.map((q, index) => (
                                    <div
                                        key={index}
                                        className="border border-slate-200 rounded-xl p-4 hover:border-emerald-300 transition"
                                    >
                                        <div className="flex items-start justify-between gap-4 mb-3">
                                            <div className="flex items-start gap-3">
                                                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
                                                    {index + 1}
                                                </span>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {q.question}
                                                    </p>
                                                    {q.type && (
                                                        <span className="inline-block mt-1 text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                                                            {getTypeLabel(q.type)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <span
                                                className={`flex-shrink-0 text-sm font-bold px-3 py-1 rounded-full ${
                                                    safeNum(q.score) >= 7
                                                        ? "bg-emerald-100 text-emerald-700"
                                                        : safeNum(q.score) >= 4
                                                        ? "bg-amber-100 text-amber-700"
                                                        : "bg-rose-100 text-rose-700"
                                                }`}
                                            >
                                                {safeNum(q.score)}/10
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-3 mb-3 ml-10">
                                            <SubScoreBar label="Confidence" value={q.confidence} color="bg-blue-500" />
                                            <SubScoreBar label="Communication" value={q.communication} color="bg-purple-500" />
                                            <SubScoreBar label="Correctness" value={q.correctness} color="bg-emerald-500" />
                                        </div>

                                        {q.feedback && (
                                            <div className="ml-10 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 flex items-start gap-2">
                                                <FaLightbulb className="text-amber-500 mt-0.5 shrink-0" />
                                                <p>
                                                    <span className="font-semibold text-slate-800">AI Feedback: </span>
                                                    {q.feedback}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="text-center text-xs text-slate-400 pt-6">
                        Generated by HirePulse.AI • {new Date().toLocaleString()}
                    </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
                    <button
                        onClick={() => navigate("/interview")}
                        className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-bold px-6 py-3 rounded-xl transition"
                    >
                        <FaRotateRight size={14} /> Start New Interview
                    </button>
                    <button
                        onClick={() => navigate("/")}
                        className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium px-6 py-3 rounded-xl transition"
                    >
                        <FaHouse size={14} /> Go Home
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ---------- Helper Components ---------- */

function MetricCard({ icon, label, value }) {
    const safeNum = (n) => {
        const v = Number(n);
        return Number.isFinite(v) ? v : 0;
    };

    const s = safeNum(value);
    const colorClass =
        s >= 7
            ? "text-emerald-600 bg-emerald-100"
            : s >= 4
            ? "text-amber-600 bg-amber-100"
            : "text-rose-600 bg-rose-100";

    return (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${colorClass}`}>
                {icon}
            </div>
            <div>
                <p className="text-xs text-slate-500 font-semibold uppercase">{label}</p>
                <p className={`text-2xl font-extrabold ${colorClass.split(" ")[0]}`}>
                    {s.toFixed(1)}
                    <span className="text-sm font-normal text-slate-400">/10</span>
                </p>
            </div>
        </div>
    );
}

function SubScoreBar({ label, value, color }) {
    const safeNum = (n) => {
        const v = Number(n);
        return Number.isFinite(v) ? v : 0;
    };
    const pct = Math.max(0, Math.min(100, (safeNum(value) / 10) * 100));
    return (
        <div>
            <div className="flex justify-between items-center mb-1">
                <p className="text-[10px] text-slate-500 font-semibold">{label}</p>
                <p className="text-[10px] font-bold text-slate-700">{safeNum(value).toFixed(1)}</p>
            </div>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

export default Step3Report;