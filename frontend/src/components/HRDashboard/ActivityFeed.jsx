import React from 'react';
import { motion } from 'framer-motion';
import { RefreshCcw, CheckCircle, UserPlus, Play } from 'lucide-react';

const ActivityFeed = ({ sessions = [] }) => {
  // Generate activities based on sessions
  const activities = sessions.flatMap(s => {
    const name = s.persona?.name || s.persona?.customData?.name || "Anonymous";
    const events = [];
    
    // Initial start event
    events.push({
      id: `${s.sessionId}-start`,
      name,
      type: 'start',
      text: 'started onboarding',
      time: 'Just now',
      icon: <UserPlus className="w-3 h-3 text-nex-cyan" />,
      color: 'bg-nex-cyan/10'
    });

    if (s.status === 'completed') {
      events.push({
        id: `${s.sessionId}-complete`,
        name,
        type: 'complete',
        text: 'successfully completed onboarding',
        time: 'Today',
        icon: <CheckCircle className="w-3 h-3 text-emerald-500" />,
        color: 'bg-emerald-500/10'
      });
    }

    return events;
  }).sort((a, b) => (a.type === 'complete' ? -1 : 1)); // Dummy sort to show variety

  return (
    <div className="bg-white shadow-md border border-slate-200 dark:bg-[#1a1f3e] dark:border-white/10 dark:shadow-none rounded-3xl p-6 transition-all duration-300">
      <div className="flex items-center gap-3 mb-6">
        <RefreshCcw className="w-5 h-5 text-violet-500 dark:text-violet-400" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Syne']">Live Activity</h3>
      </div>
      
      <div className="space-y-4">
        {activities.length > 0 ? (
          activities.slice(0, 5).map((act, i) => (
            <motion.div
              key={act.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/10 transition-all group duration-300"
            >
              <div className={`mt-1 p-2 rounded-lg ${act.color} border border-slate-200 dark:border-white/5`}>
                {act.icon}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <p className="text-sm text-slate-900 dark:text-white font-medium">
                    <span className="font-bold text-nex-cyan">{act.name}</span> {act.text}
                  </p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">{act.time}</span>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="flex items-center justify-center py-12 text-slate-400 dark:text-slate-500 text-sm italic border border-slate-200 dark:border-white/5 border-dashed rounded-2xl">
            Awaiting telemetry feed...
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
