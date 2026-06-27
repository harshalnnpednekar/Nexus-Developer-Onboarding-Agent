import React from 'react';
import { motion } from 'framer-motion';
import { Users, CheckCircle, TrendingUp, Clock } from 'lucide-react';
import { 
  LineChart, 
  Line, 
  ResponsiveContainer 
} from 'recharts';

const MetricsBar = ({ sessions = [], analyticsData = {} }) => {
  // Calculate dynamic metrics locally as a fallback
  const completedSessions = sessions.filter(s => s.status === 'completed');
  
  // Local sentiment calculation if analyticsData is missing
  const localAvgSentiment = (sessions || []).length > 0 
    ? (sessions || []).reduce((sum, s) => {
        const history = s?.analytics?.sentimentHistory || [];
        const lastVal = history.length > 0 ? history[history.length - 1] : 0.5;
        return sum + lastVal;
      }, 0) / (sessions || []).length
    : 0.5;

  // Local avg time calculation
  const localAvgTime = completedSessions.length > 0
    ? Math.round(completedSessions.reduce((sum, s) => {
        if (s.completedAt && s.createdAt) {
          return sum + Math.round((new Date(s.completedAt) - new Date(s.createdAt)) / 60000);
        }
        return sum + (s.timeOnboarding || 0);
      }, 0) / completedSessions.length)
    : 0;

  // Final values prioritized by analytics data
  const finalAvgSentiment = (analyticsData && analyticsData.averageSentiment !== undefined) ? analyticsData.averageSentiment : localAvgSentiment;
  const avgConfidence = Math.round(finalAvgSentiment * 100);
  const avgTime = (analyticsData && analyticsData.averageTime !== undefined) ? analyticsData.averageTime : localAvgTime;

  const metrics = [
    {
      label: "Active Nodes",
      value: sessions.length,
      icon: <Users className="w-5 h-5 text-nex-cyan" />,
      sub: <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" /> <span className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-widest">Connected</span></div>
    },
    {
      label: "Verified Ingestion",
      value: analyticsData.completedSessions || completedSessions.length,
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />,
      sub: <span className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-wider">Today</span>
    },
    {
      label: "System Confidence",
      value: `${avgConfidence}%`,
      icon: <TrendingUp className="w-5 h-5 text-violet-400" />,
      sub: <span className="text-[10px] text-violet-500 font-black uppercase tracking-wider">Sentiment AI</span>
    },
    {
      label: "Avg. Duration",
      value: `${avgTime}m`,
      icon: <Clock className="w-5 h-5 text-amber-500" />,
      progressBar: Math.min(100, (avgTime / 30) * 100) // Target 30m
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
      {metrics.map((m, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
          className="relative group bg-white/80 dark:bg-white/[0.03] backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl p-6 hover:border-nex-cyan/30 transition-all duration-500 shadow-sm"
        >
          {/* Subtle Glow Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-nex-cyan/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />

          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-100 dark:border-white/5">
                {m.icon}
              </div>
              {m.sub}
            </div>
            
            <h4 className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{m.label}</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-['Syne'] font-extrabold text-slate-900 dark:text-white tracking-tighter">{m.value}</span>
            </div>
            
            {m.progressBar !== undefined && (
              <div className="w-full h-1 bg-slate-100 dark:bg-white/5 rounded-full mt-5 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${m.progressBar}%` }}
                  transition={{ duration: 1.5, ease: "circOut" }}
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_10px_rgba(251,191,36,0.3)]"
                />
              </div>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default MetricsBar;
