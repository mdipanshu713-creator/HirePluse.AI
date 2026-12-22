import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FaRobot, FaCoins } from 'react-icons/fa6';
import axios from 'axios';
import { ServerUrl } from '../App';
import { setUserData } from '../redux/userSlice';
import AuthModal from './AuthModel';

const INTERVIEW_COST = 50;

function Navbar() {
  const userData = useSelector((state) => state.user?.userData);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [showCreditPopup, setShowCreditPopup] = useState(false);
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const initial = userData?.name?.trim()?.[0]?.toUpperCase() || '?';
  const credits = userData?.credits ?? 0;
  const interviewsLeft = Math.floor(credits / INTERVIEW_COST);

  const handleLogout = async () => {
    try {
      await axios.get(`${ServerUrl}/api/auth/logout`, { withCredentials: true });
    } catch (error) {
      console.log('Logout error:', error);
    } finally {
      dispatch(setUserData(null));
      setShowCreditPopup(false);
      setShowUserPopup(false);
      navigate('/');
    }
  };

  return (
    <div className="w-full bg-[#0a0a0a] px-4 py-4 flex justify-center relative z-50">
      <nav className="w-full max-w-6xl bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-3 flex items-center justify-between shadow-lg backdrop-blur-xl relative">
        <Link to="/" className="flex items-center gap-3 cursor-pointer group">
          <div className="bg-green-500 text-black p-2 rounded-lg group-hover:bg-green-400 transition-colors shadow-[0_0_15px_rgba(34,197,94,0.3)]">
            <FaRobot size={16} />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">HirePulse.AI</span>
        </Link>

        <div className="flex items-center gap-5">
          {userData ? (
            <>
              {/* Credits */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreditPopup((v) => !v);
                    setShowUserPopup(false);
                  }}
                  className="flex items-center gap-2 bg-white/[0.05] border border-white/[0.1] px-3 py-1.5 rounded-full text-sm font-medium text-gray-300 hover:bg-white/[0.1] hover:text-white transition-colors"
                >
                  <FaCoins className="text-green-400" size={14} />
                  <span>{credits}</span>
                </button>

                {showCreditPopup && (
                  <div className="absolute right-0 mt-3 w-64 bg-[#111] border border-white/[0.1] rounded-2xl shadow-2xl p-5 z-50">
                    <p className="text-sm font-semibold text-white mb-1">
                      Your Credits
                    </p>
                    <p className="text-xs text-gray-400 mb-3">
                      <span className="text-green-400 font-bold">{credits}</span> credits
                      {" · "}
                      <span className="text-white font-semibold">
                        {interviewsLeft}
                      </span>{" "}
                      interview{interviewsLeft !== 1 ? "s" : ""} left
                    </p>
                    <p className="text-xs text-gray-500 mb-4">
                      Each interview costs {INTERVIEW_COST} credits.
                    </p>
                    <button
                      type="button"
                      className="w-full bg-green-500 text-black text-sm font-bold py-2.5 rounded-lg hover:bg-green-400 transition-colors shadow-[0_0_15px_rgba(34,197,94,0.2)]"
                      onClick={() => {
                        setShowCreditPopup(false);
                        navigate('/credits'); // ✅ fixed route
                      }}
                    >
                      Buy more credits
                    </button>
                  </div>
                )}
              </div>

              {/* User */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserPopup((v) => !v);
                    setShowCreditPopup(false);
                  }}
                  className="flex items-center gap-2.5 border-l border-white/[0.1] pl-5 hover:opacity-80 transition-opacity"
                >
                  <div className="w-8 h-8 rounded-full bg-green-500 text-black flex items-center justify-center font-bold text-sm shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                    {initial}
                  </div>
                </button>

                {showUserPopup && (
                  <div className="absolute right-0 mt-3 w-48 bg-[#111] border border-white/[0.1] rounded-xl shadow-2xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-white/[0.1] mb-1">
                      <p className="text-sm font-semibold text-white truncate">{userData?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{userData?.email}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserPopup(false);
                        navigate('/history');
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/[0.05] hover:text-white transition-colors"
                    >
                      Interview History
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserPopup(false);
                        navigate('/credits');
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/[0.05] hover:text-white transition-colors"
                    >
                      Credits & Recharge
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 font-medium transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="bg-white text-black text-sm font-bold px-6 py-2 rounded-lg hover:bg-gray-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}

export default Navbar;