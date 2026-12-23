import React, { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import Credits from "./pages/Credits";
import Home from './pages/Home';
import Navbar from './components/Navbar';
import { setUserData } from './redux/userSlice';
import InterviewPage from './pages/InterviewPage';
import InterviewReport from "./pages/interviewReport";
import InterviewReportDetail from "./pages/InterviewReportDetail";

// ✅ Global Axios setting: send cookies on EVERY request
axios.defaults.withCredentials = true;

export const ServerUrl = 'https://hirep.onrender.com';

function App() {
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(`${ServerUrl}/api/auth/me`, {
          timeout: 5000,
        });
        dispatch(setUserData(result.data));
      } catch (error) {
        dispatch(setUserData(null));
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-gray-400">
        Loading...
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/interview" element={<InterviewPage />} />
        <Route path="/history" element={<InterviewReport />} />
        <Route path="/report/:id" element={<InterviewReportDetail />} />
        <Route path="/credits" element={<Credits />} />
      </Routes>
    </>
  );
}

export default App;
