import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FaRobot, FaMicrophone, FaClock, FaArrowRight } from 'react-icons/fa6';
import { motion } from 'framer-motion';

const FEATURES = [
  {
    icon: <FaRobot size={24} />,
    title: 'Dynamic Role Setup',
    text: 'Select your target role and experience level. The AI instantly adapts the difficulty and question bank to match your profile.',
  },
  {
    icon: <FaMicrophone size={24} />,
    title: 'Voice-to-Text Analysis',
    text: 'Speak naturally. Our engine transcribes your answers in real-time, analyzing tone, confidence, and technical accuracy.',
  },
  {
    icon: <FaClock size={24} />,
    title: 'Real-Time Scoring',
    text: 'Experience real interview pressure with a built-in timer. Get instant scores on your performance after every session.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function Home() {
  const navigate = useNavigate();
  const userData = useSelector((state) => state.user?.userData);

  return (
    <div className="w-full min-h-screen bg-[#0a0a0a] relative overflow-hidden flex flex-col items-center pt-24 px-4 pb-20">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.15),transparent_55%)]" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 text-xs md:text-sm font-medium text-green-400 bg-green-500/10 border border-green-500/20 px-4 py-1.5 rounded-full mb-8 backdrop-blur-sm"
      >
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        AI-Powered Smart Interview Platform
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-center text-white leading-[1.1] max-w-4xl tracking-tight z-10"
      >
        Master Your Next <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
          Tech Interview
        </span>
      </motion.h1>

      {userData && (
        <p className="text-gray-500 mt-4 z-10">Welcome back, {userData.name}</p>
      )}

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-gray-400 text-center max-w-2xl mt-6 mb-10 text-lg z-10"
      >
        Experience hyper-realistic mock interviews. Our AI analyzes your voice,
        evaluates your technical depth, and provides instant, actionable feedback.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-col sm:flex-row items-center gap-4 mb-24 z-10"
      >
        <button
          type="button"
          onClick={() => navigate('/setup')}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-500 text-black px-8 py-3.5 rounded-xl font-bold hover:bg-green-400 transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.5)] hover:-translate-y-1"
        >
          Start Interview <FaArrowRight size={14} />
        </button>
        <button
          type="button"
          onClick={() => navigate('/history')}
          className="w-full sm:w-auto bg-white/5 text-white border border-white/10 px-8 py-3.5 rounded-xl font-medium hover:bg-white/10 transition-all backdrop-blur-md"
        >
          View Past Results
        </button>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl z-10"
      >
        {FEATURES.map((feature, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            className="group bg-white/[0.03] border border-white/[0.05] hover:border-green-500/30 hover:bg-white/[0.05] rounded-3xl p-8 transition-all duration-300 backdrop-blur-xl relative overflow-hidden hover:-translate-y-1"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center text-green-400 mb-6 border border-green-500/20 group-hover:scale-110 transition-transform duration-300">
              {feature.icon}
            </div>
            <h3 className="font-bold text-white text-xl mb-3">{feature.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{feature.text}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export default Home;