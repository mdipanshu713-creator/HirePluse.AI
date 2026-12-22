import React, { useState, useEffect } from "react";
import Step1SetUp from "../components/Step1_SetUp";
import Step2Interview from "../components/Step2Interview";
import Step3Report from "../components/Step3Report";

const STEP_KEY = "interviewStep";
const DATA_KEY = "interviewData";
const SESSION_KEY = "activeInterviewSession";

function InterviewPage() {
    const [step, setStep] = useState(1);
    const [interviewData, setInterviewData] = useState(null);

    // ✅ Restore on mount
    useEffect(() => {
        try {
            const savedStep = Number(localStorage.getItem(STEP_KEY));
            const savedData = localStorage.getItem(DATA_KEY);
            const savedSession = localStorage.getItem(SESSION_KEY);

            if (savedData) {
                setInterviewData(JSON.parse(savedData));
            }

            // If a Step 2 session exists → force stay on Step 2
            if (savedSession) {
                setStep(2);
            } else if (savedStep === 2 && savedData) {
                setStep(2);
            }
        } catch (e) {
            console.warn("InterviewPage restore error:", e);
        }
    }, []);

    // ✅ Persist step + data whenever they change
    useEffect(() => {
        localStorage.setItem(STEP_KEY, String(step));
        if (interviewData) {
            // strip non-serializable File object
            const serializable = { ...interviewData, resume: undefined };
            localStorage.setItem(DATA_KEY, JSON.stringify(serializable));
        }
    }, [step, interviewData]);

    // Step 1 → Step 2
    const handleStart = (data) => {
        setInterviewData(data);
        setStep(2);
    };

    // Step 2 → Step 3
    const handleFinish = (report) => {
        setInterviewData((prev) => ({ ...(prev || {}), ...report }));
        setStep(3);

        // ✅ Clear session & step data after finishing
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(STEP_KEY);
        localStorage.removeItem(DATA_KEY);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {step === 1 && <Step1SetUp onStart={handleStart} />}

            {step === 2 && (
                <Step2Interview
                    interviewData={interviewData}
                    onFinish={handleFinish}
                />
            )}

            {step === 3 && <Step3Report interviewData={interviewData} />}
        </div>
    );
}

export default InterviewPage;