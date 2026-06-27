import React from 'react';
import { CheckCircle2, Circle, Lock, Sparkles, Swords } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ checklist }) => {
    const completedCount = checklist.filter(t => t.completed).length;
    const progressPct = (completedCount / checklist.length) * 100;

    return (
        <aside className="w-80 bg-white dark:bg-[#0f172a] border-r border-slate-200 dark:border-white/10 flex flex-col h-full overflow-hidden transition-colors duration-300">
            {/* Quest Header */}
            <div className="p-6 border-b border-slate-200 dark:border-white/10 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <motion.div
                        initial={{ rotate: -15, scale: 0.8 }}
                        animate={{ rotate: 0, scale: 1 }}
                        className="p-2 rounded-xl bg-amber-400/10 dark:bg-amber-400/10 border border-amber-300/20 dark:border-amber-300/10"
                    >
                        <Swords className="w-5 h-5 text-amber-600 dark:text-amber-500" />
                    </motion.div>
                    <div>
                        <h2 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-white">Your Onboarding Quest</h2>
                        <p className="text-[11px] text-slate-500 dark:text-white/40 font-medium mt-0.5">Complete quests to level up!</p>
                    </div>
                </div>

                {/* Progress */}
                <div className="mt-4 flex items-center gap-2.5">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPct}%` }}
                            transition={{ type: 'spring', stiffness: 40, damping: 12 }}
                            className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full"
                        ></motion.div>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-white/40 tabular-nums">
                        {completedCount}/{checklist.length}
                    </span>
                </div>
            </div>

            {/* Quest Cards */}
            <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-3 custom-sidebar-scroll">
                <style>{`
                    .custom-sidebar-scroll::-webkit-scrollbar {
                        width: 4px;
                    }
                    .custom-sidebar-scroll::-webkit-scrollbar-track {
                        background: transparent;
                    }
                    .custom-sidebar-scroll::-webkit-scrollbar-thumb {
                        background: rgba(148, 163, 184, 0.2);
                        border-radius: 20px;
                    }
                    .dark .custom-sidebar-scroll::-webkit-scrollbar-thumb {
                        background: rgba(255, 255, 255, 0.05);
                    }
                    .custom-sidebar-scroll::-webkit-scrollbar-thumb:hover {
                        background: rgba(148, 163, 184, 0.4);
                    }
                `}</style>
                <AnimatePresence>
                    {checklist.map((task, idx) => {
                        const isLocked = task.locked;
                        const isHighXP = task.xpReward >= 150;

                        return (
                            <motion.div
                                layout
                                key={task.id}
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: idx * 0.05, type: 'spring', stiffness: 100 }}
                                whileHover={{ y: isLocked ? 0 : -4, scale: isLocked ? 1 : 1.02 }}
                                className={`group relative rounded-2xl border p-4 transition-all duration-300 cursor-default
                    ${isLocked
                                        ? 'bg-slate-50 dark:bg-white/5 border-slate-100 dark:border-white/10 opacity-55'
                                        : task.completed
                                            ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20'
                                            : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-nex-cyan/30 dark:hover:bg-white/10 shadow-sm'
                                    }`}
                            >
                                <div className="flex gap-3">
                                    {/* Status icon */}
                                    <motion.div
                                        layout
                                        className="mt-0.5 flex-shrink-0"
                                    >
                                        {isLocked ? (
                                            <Lock className="w-5 h-5 text-slate-300 dark:text-white/20" />
                                        ) : task.completed ? (
                                            <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }}>
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                            </motion.div>
                                        ) : (
                                            <Circle className="w-5 h-5 text-slate-300 dark:text-white/20 group-hover:text-nex-cyan transition-colors" />
                                        )}
                                    </motion.div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-semibold leading-snug tracking-tight ${isLocked ? 'text-slate-400 dark:text-white/40'
                                            : task.completed ? 'text-slate-400 dark:text-white/40 line-through decoration-slate-300 dark:decoration-white/20'
                                                : 'text-slate-700 dark:text-white/90'
                                            }`}>
                                            {isLocked ? '???' : task.title}
                                        </p>

                                        {/* XP Badge */}
                                        <div className="mt-2.5 flex items-center gap-1.5">
                                            {isLocked ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-white/20">
                                                    <Lock className="w-3 h-3" /> Locked
                                                </span>
                                            ) : (
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${task.completed
                                                    ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                                                    : 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/30'
                                                    }`}>
                                                    {isHighXP && <Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400" />}
                                                    +{task.xpReward} XP
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Floating quest index on hover */}
                                {!isLocked && !task.completed && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-blue-500/25 opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100">
                                        {idx + 1}
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </aside>
    );
};

export default Sidebar;
