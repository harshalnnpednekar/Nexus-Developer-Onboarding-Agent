import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Users, 
    Zap, 
    RefreshCcw, 
    ShieldCheck, 
    TrendingUp, 
    AlertTriangle,
    Mail,
    Search,
    Filter,
    ChevronDown,
    Download
} from 'lucide-react';
import MetricsBar from '../components/HRDashboard/MetricsBar';
import SessionCard from '../components/HRDashboard/SessionCard';
import ChartsPanel from '../components/HRDashboard/ChartsPanel';
import ActivityFeed from '../components/HRDashboard/ActivityFeed';
import { getHRSessions, getAnalyticsOverview } from '../lib/api';
import toast from 'react-hot-toast';

const HR = () => {
    const [sessions, setSessions] = useState([]);
    const [analyticsOverview, setAnalyticsOverview] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 10000); // 10s refresh for demo reactivity
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const sessionsData = await getHRSessions();
            setSessions(sessionsData || []);
            
            try {
                const analyticsData = await getAnalyticsOverview();
                setAnalyticsOverview(analyticsData || {});
            } catch (aErr) {
                console.warn("Analytics overview fetch failed:", aErr);
            }
        } catch (err) {
            console.error("Dashboard Data Sync Error:", err);
            toast.error("Telemetry link unstable. Reconnecting...");
        } finally {
            setIsLoading(false);
        }
    };

    const renderEmptyState = () => (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 bg-white dark:bg-white/5 border-2 border-slate-200 dark:border-white/5 border-dashed rounded-3xl"
        >
            <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center mb-6">
                <Users className="w-10 h-10 text-slate-300 dark:text-slate-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white font-['Syne']">No active onboarding sessions</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2">New sessions will appear here as candidates engage with the agent.</p>
        </motion.div>
    );

    return (
        <div className="pt-24 px-8 pb-12 font-['Inter'] min-h-screen bg-[#f8fafc] dark:bg-[#0A0F1E] transition-colors duration-300">
            <header className="mb-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="w-2 h-2 rounded-full bg-nex-cyan animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-nex-cyan">Strategic Oversight</span>
                        </div>
                        <h1 className="text-4xl font-['Syne'] font-extrabold tracking-tight text-[#0f172a] dark:text-white mb-2">
                            HR Command Center
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
                            Real-time intelligence and predictive analytics for the NexusOnboard ecosystem. monitoring candidate sentiment and technical proficiency.
                        </p>
                    </div>
                    
                    <button 
                        onClick={() => {
                            setIsLoading(true);
                            fetchData();
                        }}
                        className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-700 dark:text-white font-bold hover:bg-slate-50 dark:hover:bg-white/10 transition-all shadow-sm active:scale-95"
                    >
                        <RefreshCcw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Sync Data
                    </button>
                </div>

                <MetricsBar sessions={sessions} analyticsData={analyticsOverview} />
            </header>

            <main className="max-w-7xl mx-auto space-y-12">
                {/* Global Pulse Indicator */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 mb-2 px-4 py-2 rounded-full bg-emerald-500/5 border border-emerald-500/10 w-fit"
                >
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest">Sentient Grid Online</span>
                </motion.div>

                <div className="flex flex-col gap-12">
                    {/* Section 1: Active Telemetry */}
                    <section className="bg-white shadow-md border border-slate-200 dark:bg-[#1a1f3e] dark:border-white/10 dark:shadow-none rounded-3xl p-8 transition-all duration-300">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-nex-cyan/10">
                                    <Zap className="w-5 h-5 text-nex-cyan" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-[#0f172a] dark:text-white font-['Syne']">Onboarding Telemetry</h3>
                                    <p className="text-xs text-slate-600 dark:text-slate-400">Real-time candidate integration monitoring</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-nex-cyan/10 text-nex-cyan border border-nex-cyan/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-nex-cyan animate-pulse" />
                                <span className="text-[10px] font-black uppercase tracking-widest">{(sessions || []).length} Live Sessions</span>
                            </div>
                        </div>
                        
                        <div className="space-y-6">
                            {isLoading ? (
                                <div className="flex items-center justify-center py-20 text-slate-500 dark:text-slate-400 text-sm italic border-2 border-slate-200 dark:border-white/5 border-dashed rounded-2xl">
                                    <div className="flex flex-col items-center gap-3">
                                        <RefreshCcw className="w-6 h-6 animate-spin text-nex-cyan" />
                                        Syncing Sentient Data...
                                    </div>
                                </div>
                            ) : (sessions || []).length === 0 ? (
                                renderEmptyState()
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {(sessions || []).filter(s => s && s.sessionId).map(session => (
                                        <SessionCard key={session.sessionId} session={session} />
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Section 2: Sentiment Matrix */}
                    <ChartsPanel sessions={sessions} analyticsData={analyticsOverview} />

                    {/* Section 3: Intelligence Queue (Functional) */}
                    <section className="bg-white shadow-md border border-slate-200 dark:bg-[#1a1f3e] dark:border-white/10 dark:shadow-none rounded-3xl p-8 transition-all duration-300">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-violet-500/10">
                                    <Mail className="w-5 h-5 text-violet-500" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-[#0f172a] dark:text-white font-['Syne']">Intelligence Queue</h3>
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
                                        <p className="text-[10px] text-violet-500 dark:text-violet-400 font-black uppercase tracking-widest">Live Sentient Triage</p>
                                    </div>
                                </div>
                            </div>
                            {(sessions || []).filter(s => s && (s.analytics?.flightRisk || 0) > 30).length > 0 && (
                                <div className="px-3 py-1 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 text-[10px] font-black uppercase tracking-widest animate-pulse">
                                    Action Required
                                </div>
                            )}
                        </div>
                        
                        <div className="space-y-4">
                            {(sessions || []).filter(s => s && (s.analytics?.flightRisk || 0) > 30).length === 0 ? (
                                <div className="flex items-center justify-center py-16 text-slate-600 dark:text-slate-500 text-sm italic border-2 border-slate-200 dark:border-white/5 border-dashed rounded-2xl bg-slate-50/10 dark:bg-black/20">
                                    <div className="text-center">
                                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center mx-auto mb-3">
                                            <ShieldCheck className="w-5 h-5 text-slate-400 dark:text-slate-600" />
                                        </div>
                                        All systems nominal. No high-risk flags detected.
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {(sessions || []).filter(s => s && (s.analytics?.flightRisk || 0) > 30).map(s => (
                                        <div key={s.sessionId} className="p-4 rounded-2xl border border-red-500/20 bg-red-500/[0.02] flex items-center justify-between group">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 font-bold text-xs">
                                                    {s.persona?.name?.[0] || "U"}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-[#0f172a] dark:text-white">{s.persona?.name || "Unknown"}</p>
                                                    <p className="text-[9px] text-red-500 uppercase font-black tracking-tighter">Flight Risk: {s.analytics?.flightRisk}%</p>
                                                </div>
                                            </div>
                                            <button className="p-2 rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-500 transition-colors">
                                                <Mail className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Section 4: Live Activity Feed */}
                    <ActivityFeed sessions={sessions} />
                </div>
            </main>

            {/* Status Bar */}
            <footer className="mt-12 max-w-7xl mx-auto flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-600 font-bold uppercase tracking-widest border-t border-slate-200 dark:border-white/5 pt-8">
                <div className="flex items-center gap-4">
                    <span>Build 1.0.42-NEXUS</span>
                    <span>System Latency: 12ms</span>
                </div>
                <div>
                   © 2026 NEXUS ONBOARD SOLUTIONS
                </div>
            </footer>
        </div>
    );
};

export default HR;
