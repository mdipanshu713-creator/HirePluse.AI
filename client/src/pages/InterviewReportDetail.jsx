import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaSpinner } from "react-icons/fa6";
import { ServerUrl } from "../App";
import Step3Report from "../components/Step3Report";

function InterviewReportDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const res = await axios.get(
                    `${ServerUrl}/api/interview/${id}`,
                    { withCredentials: true }
                );
                setData(res.data);
            } catch (err) {
                console.error("Report fetch error:", err);
                alert("Failed to load interview report");
                navigate("/history");
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
                <FaSpinner className="animate-spin text-emerald-400 text-3xl mb-3" />
                <p className="text-slate-300 text-sm">Loading report...</p>
            </div>
        );
    }

    return <Step3Report interviewData={data} />;
}

export default InterviewReportDetail;