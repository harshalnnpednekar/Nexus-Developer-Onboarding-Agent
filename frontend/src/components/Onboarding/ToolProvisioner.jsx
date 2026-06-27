import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Slack, 
  Github, 
  Terminal, 
  CheckCircle, 
  Loader2, 
  ShieldCheck, 
  ExternalLink,
  User as UserIcon,
  Cpu,
  Fingerprint
} from 'lucide-react';
import confetti from 'canvas-confetti';
import axios from 'axios';
import { useStore } from '../../lib/store';
import { updateAgentSession } from '../../lib/api';

const initialSteps = [
  { 
    id: 0, 
    text: "Authenticating Enterprise SSO...", 
    icon: Loader2, 
    animate: "spin",
    logs: ["[SYS] Connecting to SSO gateway...", "[AUTH] Token handshake initialized.", "[AUTH] Identity verified."]
  },
  { 
    id: 1, 
    text: "Provisioning Slack Workspace...", 
    icon: Slack,
    logs: ["> POST /api/v2/slack/auto-join", "[SYS] Mapping user to #engineering-hq", "[200 OK] Workspace presence established."]
  },
  { 
    id: 2, 
    text: "Generating GitHub Invites...", 
    icon: Github,
    logs: ["> PUT /github/org/teams/onboarding", "[SYS] Propagating repository SSH keys", "[200 OK] Invitations dispatched."]
  },
  { 
    id: 3, 
    text: "Deploying Dev Environment...", 
    icon: Terminal,
    logs: ["[SYS] Spawning ephemeral container...", "[SYS] Injecting ENV: NEX_DEV_PORTAL", "[READY] Endpoint live at dev.nexus.arpa"]
  },
  { 
    id: 4, 
    text: "✅ All Systems Go.", 
    icon: CheckCircle, 
    color: "text-emerald-500",
    logs: ["[SUCCESS] Protocol 10-Alpha complete.", "[SYS] All systems operational.", "Welcome to the Nexus."]
  }
];

const ToolProvisioner = () => {
  const user = useStore(state => state.user);
  const token = useStore(state => state.token);
  const sessionId = useStore(state => state.sessionId);
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [logs, setLogs] = useState([]);
  const [provisionResults, setProvisionResults] = useState(null);
  const [steps, setSteps] = useState(initialSteps);
  const triggeredRef = useRef(false);

  // Generate a stable employee ID
  const employeeId = useMemo(() => `NEX-${Math.floor(1000 + Math.random() * 9000)}`, []);

  // Trigger real provisioning API call on mount
  useEffect(() => {
    const triggerProvisioning = async () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;

      try {
        console.log("🛠️ Triggering backend provisioning...");
        const response = await axios.post('/api/integrations/provision', {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data.success) {
          const results = response.data.results;
          setProvisionResults(results);
          
          // Dynamically update steps with real results from the API
          setSteps(prevSteps => {
            const newSteps = [...prevSteps];
            
            // Inject Jira ticket ID into final logs
            newSteps[4].logs = [
                `[SUCCESS] Jira Ticket ${results.jira.ticketId} assigned.`,
                ...newSteps[4].logs
            ];
            
            // Inject Slack detail
            newSteps[1].logs = [
                ...newSteps[1].logs,
                `[INFO] ${results.slack.details}`
            ];

            return newSteps;
          });
        }
      } catch (error) {
        console.error("❌ Provisioning API failed:", error);
      }
    };

    triggerProvisioning();
  }, [token]);

  useEffect(() => {
    // Clear logs for new step
    setLogs([]);
    
    // Manage log timeouts securely
    const logTimeouts = [];
    
    const stepLogs = steps[currentStep].logs;
    if (stepLogs) {
      stepLogs.forEach((log, i) => {
        const timeoutId = setTimeout(() => {
          setLogs(prev => [...prev, log].slice(-6));
        }, i * 300);
        logTimeouts.push(timeoutId);
      });
    }

    let transitionTimer;
    if (currentStep < steps.length - 1) {
      transitionTimer = setTimeout(() => {
        // Award XP after each significant step completion
        const currentXP = useStore.getState().xp;
        const nextXp = currentXP + 90;
        
        // Sync to backend in the background
        if (sessionId) {
            updateAgentSession(sessionId, { xp: nextXp });
        }

        useStore.setState({ xp: nextXp });
        setCurrentStep(prev => prev + 1);
      }, 1500);
    } else if (!isFinished) {
      transitionTimer = setTimeout(() => {
        setIsFinished(true);
        const finalXp = 650;
        
        useStore.getState().addMessage({
          role: 'agent',
          content: "🎊 **Onboarding Certified!**\n\nYou've officially graduated from recruit to **Champion**. Your systems are hot, your access is live, and you're ready to ship.\n\nI've finalized your technical profile for the HR analytics center. See you in the field!"
        });

        if (sessionId) {
            updateAgentSession(sessionId, { xp: finalXp, status: 'completed' });
        }

        useStore.setState({ xp: finalXp });
        
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#22D3EE', '#7C3AED', '#ffffff']
        });
      }, 1000);
    }

    return () => {
      logTimeouts.forEach(clearTimeout);
      if (transitionTimer) clearTimeout(transitionTimer);
    };
  }, [currentStep, steps.length, isFinished, sessionId]);

  const activeStep = steps[currentStep];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto p-1.5 rounded-[3rem] bg-gradient-to-br from-nex-cyan/30 to-violet-500/30 shadow-[0_0_50px_rgba(34,211,238,0.15)] backdrop-blur-3xl border border-white/20 overflow-hidden"
    >
      <div className="bg-[#0f172a]/90 backdrop-blur-2xl rounded-[2.8rem] p-10 md:p-14 relative overflow-hidden">
        {/* Subtle background grid effect */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        
        <div className="flex flex-col items-center text-center relative z-10">
          
          {/* Progress Indicator */}
          <div className="flex gap-3 mb-12">
            {steps.map((s, idx) => (
              <motion.div
                key={s.id}
                initial={false}
                animate={{ 
                  width: idx === currentStep ? 48 : 12,
                  backgroundColor: idx <= currentStep ? "#00D4FF" : "rgba(255,255,255,0.08)"
                }}
                className="h-2.5 rounded-full shadow-[0_0_10px_rgba(0,212,255,0.3)] transition-all duration-700"
              />
            ))}
          </div>

          {!isFinished ? (
            <>
              {/* Animated Icon & Text Area */}
              <div className="h-40 flex flex-col items-center justify-center w-full relative mb-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, y: 30, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -30, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    className="flex flex-col items-center"
                  >
                    <div className={`p-6 rounded-[2rem] bg-white/5 border border-white/10 mb-8 shadow-2xl backdrop-blur-md ${activeStep.color || 'text-nex-cyan'}`}>
                      <activeStep.icon className={`w-12 h-12 ${activeStep.animate === 'spin' ? 'animate-spin' : ''}`} />
                    </div>
                    
                    <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight font-['Syne'] uppercase">
                      {activeStep.text}
                    </h2>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Hacker Terminal Logs */}
              <div className="w-full max-w-lg mt-12 p-6 bg-black/60 rounded-[2rem] border border-white/10 font-mono text-left overflow-hidden h-44 shadow-2xl relative">
                <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
                  <span className="text-[11px] text-white/40 ml-3 uppercase tracking-[0.2em] font-bold">nexus://core.provisioner.v1</span>
                </div>
                <div className="space-y-1.5 scrollbar-hide overflow-y-auto h-24">
                  {logs.map((log, i) => (
                    <motion.p 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={i} 
                      className="text-[11px] text-emerald-400/90 font-bold tracking-tight"
                    >
                      <span className="text-white/20 mr-3 font-medium">nexus@terminal:~$</span>
                      {log}
                    </motion.p>
                  ))}
                  <motion.div 
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="w-2 h-4 bg-emerald-400 inline-block ml-1 align-middle"
                  />
                </div>
              </div>
            </>
          ) : (
            /* Digital ID Badge */
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="relative w-full max-w-sm"
            >
              <div className="absolute inset-0 bg-[#00D4FF]/15 blur-[120px] rounded-full" />
              <div className="relative bg-white/[0.03] border border-white/20 rounded-[3rem] p-10 backdrop-blur-3xl overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.5)] group">
                {/* Visual accents */}
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#00D4FF]/10 blur-[60px] rounded-full" />
                <div className="absolute top-12 right-12 p-4 rounded-2xl bg-white/5 border border-white/10 shadow-inner">
                   <Cpu className="w-10 h-10 text-nex-cyan/50" />
                </div>
                
                <div className="flex flex-col items-center">
                  <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#00D4FF] to-[#7C3AED] p-1.5 mb-8 shadow-[0_0_30px_rgba(0,212,255,0.3)] relative">
                    <div className="w-full h-full rounded-full bg-[#0f172a] flex items-center justify-center overflow-hidden">
                      <UserIcon className="w-14 h-14 text-white" />
                    </div>
                    <motion.div 
                      animate={{ scale: [1, 1.15, 1], rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="absolute -bottom-1 -right-1 p-2.5 bg-emerald-500 rounded-full border-4 border-[#0f172a] shadow-lg"
                    >
                      <ShieldCheck className="w-4 h-4 text-white" />
                    </motion.div>
                  </div>

                  <h3 className="text-3xl font-black text-white font-['Syne'] tracking-tight mb-1">
                    {user?.name || "Employee"}
                  </h3>
                  <p className="text-xs font-black text-[#00D4FF] uppercase tracking-[0.4em] opacity-80 mb-2">
                     {user?.role || "Nexus Contributor"}
                  </p>
                  
                  <div className="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-8">
                     <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Access: Level Alpha</span>
                  </div>

                  <div className="pt-10 border-t border-white/10 w-full px-2 space-y-5">
                    <div className="flex justify-between items-center group/id">
                       <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white/30">Internal ID</span>
                       <span className="text-base font-black text-white font-mono tracking-tighter group-hover/id:text-[#00D4FF] transition-colors">{employeeId}</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white/30">Security Tier</span>
                       <div className="flex items-center gap-2">
                         <Fingerprint className="w-4 h-4 text-nex-cyan/40" />
                         <span className="text-xs font-black text-white uppercase tracking-widest">Authorized</span>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#00D4FF] via-violet-500 to-[#00D4FF] bg-[length:200%_100%] animate-gradient-x" />
              </div>
            </motion.div>
          )}

          {/* Final Action Button */}
          <AnimatePresence>
            {isFinished && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-12 w-full flex justify-center"
              >
                <button 
                  onClick={() => {
                    const store = useStore.getState();
                    // Clear everything for a clean demo transition
                    store.logout();
                    // Hard clear of messages and checklist just in case
                    useStore.setState({ messages: [], checklist: [], isProvisioning: false });
                    setTimeout(() => {
                        window.location.href = '/login';
                    }, 100);
                  }}
                  className="group relative flex items-center gap-4 bg-white text-slate-900 px-10 py-5 rounded-[1.5rem] font-black uppercase tracking-tighter hover:scale-105 transition-all active:scale-95 shadow-[0_30px_60px_rgba(255,255,255,0.15)] overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#00D4FF] to-[#7C3AED] opacity-0 group-hover:opacity-10 transition-opacity" />
                  <div className="p-1 px-2.5 rounded-lg bg-slate-900/5 group-hover:bg-nex-cyan group-hover:text-white transition-colors">
                    <Fingerprint className="w-5 h-5" />
                  </div>
                  Finalize & Logout
                  <ExternalLink className="w-5 h-5 opacity-40 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          
        </div>
      </div>
    </motion.div>
  );
};

export default ToolProvisioner;
