import React from 'react';
import { Zap, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

const Header = ({ levelText, xpText, xpPercentage }) => {
    return (
        <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-white/5 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-6 py-3 transition-colors duration-300">
            <div className="flex items-center justify-between max-w-full">
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="w-10 h-10 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-blue-600/30 transition-transform group-hover:scale-105"
                        >
                            N
                        </motion.div>
                    </div>
                    <motion.div
                        initial={{ x: -10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                    >
                        <h1 className="text-lg font-extrabold tracking-tight text-slate-800 dark:text-white">NexusOnboard</h1>
                        <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-slate-400 dark:text-white/40 -mt-0.5">AI Onboarding</p>
                    </motion.div>
                </div>

                {/* User Stats */}
                <div className="flex items-center gap-6">
                    {/* Level Badge — animated glow */}
                    <motion.div
                        layout
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-300/30"
                        style={{ animation: 'glowPulse 3s ease-in-out infinite' }}
                    >
                        <Trophy className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                        <span className="text-sm font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                            {levelText}
                        </span>
                    </motion.div>

                    {/* XP Progress */}
                    <div className="flex items-center gap-3">
                        <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400 drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]" />
                        <div className="relative w-40 h-3.5 bg-slate-200/60 dark:bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.max(xpPercentage, 3)}%` }}
                                transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                                className={`h-full ${xpPercentage >= 100 ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-600 shadow-[0_0_15px_rgba(59,130,246,0.5)]'} rounded-full relative`}
                            >
                                {/* Shimmer sweep */}
                                <div className="absolute inset-0 rounded-full overflow-hidden">
                                    <div
                                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                                        style={{ animation: 'shimmer 2.5s ease-in-out infinite' }}
                                    ></div>
                                </div>
                            </motion.div>
                        </div>
                        <motion.span
                            key={xpText}
                            initial={{ scale: 0.9, opacity: 0.5 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-xs font-semibold text-slate-500 dark:text-white/40 tabular-nums min-w-[72px] text-right"
                        >
                            {xpText}
                        </motion.span>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
