import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Legend, 
  Tooltip 
} from 'recharts';
import { Users } from 'lucide-react';

const ChartsPanel = ({ sessions = [] }) => {
  // Aggregate sentiment distribution
  const sentimentCounts = (sessions || []).reduce((acc, s) => {
    const history = s?.analytics?.sentimentHistory || [];
    const lastVal = history.length > 0 ? history[history.length - 1] : 0.5;
    if (lastVal > 0.6) acc.positive++;
    else if (lastVal < 0.4) acc.negative++;
    else acc.neutral++;
    return acc;
  }, { positive: 0, neutral: 0, negative: 0 });

  const data = [
    { name: 'Positive', value: sentimentCounts.positive, color: '#10B981' },
    { name: 'Neutral', value: sentimentCounts.neutral, color: '#F59E0B' },
    { name: 'Negative', value: sentimentCounts.negative, color: '#EF4444' }
  ].filter(d => d.value > 0);

  return (
    <div className="bg-white shadow-md border border-slate-200 dark:bg-[#1a1f3e] dark:border-white/10 dark:shadow-none rounded-3xl p-6 h-fit transition-all duration-300">
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-500/10">
            <Users className="w-5 h-5 text-amber-500 dark:text-amber-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Syne']">Sentiment Overview</h3>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest">Live Sentient Stream</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="h-[250px] w-full">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--tooltip-bg, #fff)', 
                  border: '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '12px',
                  color: 'inherit',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
                itemStyle={{ color: 'inherit' }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                formatter={(value) => <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 dark:text-slate-500 text-sm italic border border-slate-200 dark:border-white/5 border-dashed rounded-2xl">
            Sentiment aggregation in progress...
          </div>
        )}
      </div>
    </div>
  );
};

export default ChartsPanel;
