import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { Briefcase, ShieldCheck, ArrowRight, Zap, Globe, Cpu } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useStore();
  const [particles, setParticles] = useState([]);

  /* Auto-redirect disabled for demo control */
  // useEffect(() => {
  //   if (isAuthenticated && user) {
  //     navigate(user.role === 'hr' ? '/hr' : '/onboard');
  //   }
  // }, [isAuthenticated, user, navigate]);

  // Generate random particles
  useEffect(() => {
    const p = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 15 + 10,
      delay: Math.random() * 5,
    }));
    setParticles(p);
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-slate-50 dark:bg-[#0A0F1E] flex flex-col items-center justify-center px-6 py-20 overflow-y-auto">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-nex-cyan/20 dark:bg-nex-cyan/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/20 dark:bg-purple-600/10 rounded-full blur-[120px] animate-pulse" />
      </div>

      {/* Particle Field */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute bg-slate-400/20 dark:bg-white/10 rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
            }}
            animate={{
              y: [-20, -200],
              opacity: [0, 0.5, 0],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "linear",
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-5xl w-full text-center flex flex-col items-center">
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 1 }}
           className="mb-8 p-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-md flex items-center gap-2 shadow-sm"
        >
          <div className="w-2 h-2 rounded-full bg-nex-cyan animate-ping" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/50">Next-Gen Sentient Intelligence v2.0</span>
        </motion.div>

        {/* Main Heading */}
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="font-['Syne'] text-7xl md:text-9xl font-extrabold text-slate-900 dark:text-white tracking-tighter mb-8 leading-[0.9]"
        >
          Meet <span className="text-nex-cyan drop-shadow-[0_0_30px_rgba(0,212,255,0.3)]">NEX.</span>
        </motion.h1>

        {/* Subtitles */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl mx-auto space-y-6 mb-16"
        >
          <h2 className="text-xl md:text-3xl font-bold text-slate-700 dark:text-white/80 leading-relaxed">
            The World's First <span className="text-purple-600 dark:text-purple-400">Emotionally Aware</span> Developer Onboarding Intelligence.
          </h2>
          <p className="text-slate-500 dark:text-white/40 text-lg font-medium tracking-wide">
            Stop onboarding. Start Integrating. NEX adapts to your engineers' technical depth and emotional state in real-time.
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-col md:flex-row gap-6 mb-24 w-full justify-center items-center"
        >
          {/* Employee Button */}
          <motion.button
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/login?role=employee')}
            className="group relative w-full md:w-auto px-10 py-5 rounded-2xl bg-nex-cyan text-slate-900 font-black text-lg flex items-center justify-center gap-3 overflow-hidden shadow-[0_20px_40px_rgba(0,212,255,0.2)]"
          >
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
            <Briefcase className="w-5 h-5" />
            Begin Onboarding
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>
          
          {/* HR Button - Same Color now */}
          <motion.button
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/login?role=hr')}
            className="group relative w-full md:w-auto px-10 py-5 rounded-2xl bg-nex-cyan text-slate-900 font-black text-lg flex items-center justify-center gap-3 overflow-hidden shadow-[0_20px_40px_rgba(0,212,255,0.2)]"
          >
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
            <ShieldCheck className="w-5 h-5" />
            HR Command Center
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </motion.div>

        {/* Stats Row */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl"
        >
          {[
            { label: "11 Systems", value: "Verified Ingestion", icon: <Globe className="w-5 h-5" /> },
            { label: "9 Personas", value: "Adaptive Paths", icon: <Cpu className="w-5 h-5 text-purple-600 dark:text-purple-400" /> },
            { label: "Predictive", value: "Real-time ROI", icon: <Zap className="w-5 h-5 text-amber-500" /> }
          ].map((stat, i) => (
            <div key={i} className="relative group p-8 rounded-3xl bg-white/50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex flex-col items-center hover:bg-white dark:hover:bg-white/[0.05] transition-all shadow-sm">
              <div className="mb-4 p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-nex-cyan group-hover:scale-110 transition-transform">
                {stat.icon}
              </div>
              <span className="text-slate-800 dark:text-white font-bold text-xl mb-1">{stat.label}</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-white/30">{stat.value}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default Landing;
