import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { ExternalLink, Mail, User, Loader2, Zap, TrendingUp, AlertTriangle, CheckCircle, Clock, FileText } from 'lucide-react';
import { sendHREmail } from '../../lib/api';
import { useStore } from '../../lib/store';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SessionCard = ({ session }) => {
  const [isSending, setIsSending] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { theme } = useStore();
  
  // Hardened data access
  const { sessionId, persona, checklist = [], analytics = {} } = session || {};
  const analyticsSafe = analytics || {};
  const { nlpSkills = [], flightRisk = 0, etpDays = 30, sentimentHistory = [] } = analyticsSafe;

  // Calculate progress
  const completedItems = (checklist || []).filter(item => item && item.completed).length;
  const progressPercent = (checklist || []).length > 0 ? (completedItems / checklist.length) * 100 : 0;

  // Sentiment sparkline data (High contrast for light mode)
  const sparkData = (sentimentHistory || []).length > 0 
    ? sentimentHistory.slice(-10).map((val, i) => ({ sentiment: val }))
    : [{ sentiment: 0.5 }, { sentiment: 0.5 }];
  const currentSentiment = (sentimentHistory || []).length > 0 ? sentimentHistory[sentimentHistory.length - 1] : 0.5;

  const getSentimentColor = (val) => {
    if (val > 0.6) return 'bg-emerald-500';
    if (val < 0.4) return 'bg-red-500';
    return 'bg-amber-500';
  };

  const getFlightRiskColor = (risk) => {
    if (risk > 40) return 'text-red-600 bg-red-50 border-red-200 dark:text-red-500 dark:bg-red-500/10 dark:border-red-500/20';
    if (risk < 15) return 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-500 dark:bg-emerald-500/10 dark:border-emerald-500/20';
    return 'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-500 dark:bg-amber-500/10 dark:border-amber-500/20';
  };

  const getInitials = (name) => {
    if (!name || typeof name !== 'string') return "U";
    return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase();
  };

  const handleEmailSend = async () => {
    if (isSending || !sessionId) return;
    setIsSending(true);
    const loadingToast = toast.loading('Generating Intelligence Report...');
    try {
      await sendHREmail(sessionId);
      const name = persona?.name || persona?.customData?.name || 'Employee';
      toast.success(`Report sent to HR for ${name}`, { id: loadingToast });
    } catch (err) {
      console.error("Email send failed:", err);
      toast.error('Failed to send report. Metadata link unstable.', { id: loadingToast });
    } finally {
      setIsSending(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (isExporting) return;
    setIsExporting(true);
    const loadingToast = toast.loading('Compiling Technical Profile...');
    
    try {
      const name = persona?.name || persona?.customData?.name || 'Employee';
      const doc = new jsPDF();

      // Title
      doc.setFontSize(22);
      doc.setTextColor(33, 211, 238); // Nex Cyan
      doc.text("NEXUS INTELLIGENCE REPORT", 20, 20);
      
      // Header Info
      doc.setFontSize(12);
      doc.setTextColor(80, 80, 80);
      doc.text(`Candidate: ${name}`, 20, 35);
      doc.text(`Role: ${persona?.role || 'In Queue'} (${persona?.seniority || 'Junior'})`, 20, 42);
      doc.text(`Session ID: ${sessionId}`, 20, 49);
      doc.text(`Date Generated: ${new Date().toLocaleDateString()}`, 20, 56);

      // Predictive Analytics Section
      doc.setDrawColor(200);
      doc.line(20, 65, 190, 65);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("PREDICTIVE ANALYTICS", 20, 75);
      
      doc.setFontSize(12);
      doc.text(`Flight Risk Index: ${flightRisk}%`, 25, 85);
      doc.text(`Estimated Time to Productivity: ${etpDays} Days`, 25, 92);
      doc.text(`Current Sentiment Level: ${Math.round(currentSentiment * 100)}%`, 25, 99);

      // Competency Vector (Table Format)
      doc.setFontSize(16);
      doc.text("COMPETENCY VECTOR", 20, 115);
      
      const skillsData = (nlpSkills || []).map(skill => [skill.subject, `${skill.A}/100`]);
      if (skillsData.length > 0) {
        autoTable(doc, {
          startY: 120,
          head: [['Skill Area', 'Proficiency Score']],
          body: skillsData,
          theme: 'striped',
          headStyles: { fillColor: [33, 211, 238] }
        });
      }

      // Onboarding Progress
      const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 15 : 140;
      doc.text("ONBOARDING INTEGRATION", 20, finalY);
      doc.setFontSize(12);
      doc.text(`Completion: ${Math.round(progressPercent)}%`, 25, finalY + 10);
      doc.text(`Duration Recorded: ${session?.timeOnboarding || 0} Minutes`, 25, finalY + 17);

      // Footer
      doc.setFontSize(10);
      doc.setTextColor(150);
      doc.text("This is an AI-generated report by Project Nexus Sentient Monitoring.", 20, 280);

      doc.save(`Nexus_Report_${name.replace(/\s+/g, '_')}.pdf`);
      toast.success("Intelligence report downloaded", { id: loadingToast });
    } catch (err) {
      console.error("PDF Export failed:", err);
      toast.error('PDF generation error. Ensure jspdf-autotable is linked.', { id: loadingToast });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white shadow-md border border-slate-200 dark:bg-white/[0.03] dark:backdrop-blur-xl dark:border-white/10 rounded-2xl p-6 hover:border-nex-cyan/30 transition-all duration-300 group"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-nex-cyan/20 to-violet-500/20 border border-slate-200 dark:border-white/20 flex items-center justify-center font-['Syne'] font-black text-nex-cyan text-xl overflow-hidden shadow-inner">
               { (persona?.name || persona?.customData?.name) ? getInitials(persona?.name || persona?.customData?.name) : <User className="w-6 h-6" />}
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900 border-2 border-white dark:border-[#0A0F1E] flex items-center justify-center shadow-lg">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-lg font-bold text-[#0f172a] dark:text-white tracking-tight font-['Syne']">
                {persona?.name || persona?.customData?.name || "Anonymous Employee"}
              </h4>
              {session?.status === 'completed' && (
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-700 dark:text-white/40 bg-slate-100 dark:bg-white/5 px-2 py-1 rounded-lg border border-slate-200 dark:border-transparent">
                {persona?.role || "In Queue"}
              </span>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-400/20 px-2 py-1 rounded-lg">
                {persona?.seniority || "Junior"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <div className="h-[30px] w-[80px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkData}>
                <Line 
                  type="monotone" 
                  dataKey="sentiment" 
                  stroke="#22D3EE" 
                  strokeWidth={2} 
                  dot={false} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-2">
             <span className="text-[9px] text-slate-500 dark:text-white/30 font-black uppercase tracking-widest">Sentient Pulse</span>
             <div className={`w-1.5 h-1.5 rounded-full ${getSentimentColor(currentSentiment)} shadow-lg shadow-current/20`} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-end mb-2.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-white/40">Onboarding Integration</span>
              <span className="text-xs font-black text-nex-cyan">{Math.round(progressPercent)}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden border border-slate-200 dark:border-transparent">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1.5, ease: "circOut" }}
                className="relative h-full bg-gradient-to-r from-nex-cyan via-blue-500 to-violet-500 shadow-[0_0_15px_rgba(34,211,238,0.4)]"
              />
            </div>
            {session?.timeOnboarding > 0 && (
               <div className="mt-2 flex items-center gap-1.5">
                 <Clock className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                 <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Completed in {session.timeOnboarding}m</span>
               </div>
            )}
          </div>

          <div className="bg-slate-50/50 dark:bg-black/20 rounded-2xl p-4 border border-slate-200 dark:border-white/5">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-3.5 h-3.5 text-nex-cyan animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 dark:text-white/50">Competency Vector</span>
            </div>
            <div className="h-[140px] w-full min-h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={nlpSkills}>
                  <PolarGrid stroke={theme === 'dark' ? "rgba(255,255,255,0.1)" : "#1e293b"} strokeOpacity={theme === 'dark' ? 1 : 0.6} />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.5)' : '#0f172a', fontSize: 7, fontWeight: 900 }} 
                  />
                  <Radar
                    name="Employee"
                    dataKey="A"
                    stroke="#22D3EE"
                    fill="#22D3EE"
                    fillOpacity={0.4}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-1">
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 dark:text-white/40">Predictive Analytics</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center transition-colors shadow-sm ${getFlightRiskColor(flightRisk)}`}>
                <AlertTriangle className="w-5 h-5 mb-2 opacity-80" />
                <span className="text-[9px] font-black uppercase tracking-wider mb-1">Flight Risk</span>
                <span className="text-xl font-black">{flightRisk}%</span>
              </div>
              <div className="p-4 rounded-2xl border border-nex-cyan/20 bg-nex-cyan/5 text-nex-cyan flex flex-col items-center justify-center text-center shadow-sm">
                <TrendingUp className="w-5 h-5 mb-2 opacity-80" />
                <span className="text-[9px] font-black uppercase tracking-wider mb-1">Productivity</span>
                <span className="text-xl font-black">{etpDays}d</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button 
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0f172a] border border-[#1e293b] dark:bg-white/5 dark:border-white/10 text-[10px] font-black uppercase tracking-[0.2em] text-white hover:bg-black dark:hover:bg-white/10 transition-all shadow-lg active:scale-95 disabled:opacity-50"
            >
              {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
              Full Intel
            </button>
            <button 
              onClick={handleEmailSend}
              disabled={isSending}
              className="w-14 flex items-center justify-center py-3 px-4 rounded-xl border border-slate-300 bg-white dark:bg-white/5 dark:border-white/10 text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-white/10 transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Generate Intelligence Report"
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin text-nex-cyan" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SessionCard;
