import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { startSession, sendMessage } from '../lib/api';
import { useStore } from '../lib/store';

/* ── Level thresholds (mirrors personaService.calculateLevel) ── */
function calculateLevel(xp, totalXP) {
  const t = totalXP || 600;
  if (xp >= t) return { level: 4, levelName: 'Champion', nextLevelXP: null };
  if (xp >= t * 0.5) return { level: 3, levelName: 'Contributor', nextLevelXP: t };
  if (xp >= t * 0.25) return { level: 2, levelName: 'Explorer', nextLevelXP: Math.ceil(t * 0.5) };
  return { level: 1, levelName: 'Newcomer', nextLevelXP: Math.ceil(t * 0.25) };
}

function OnboardingPage() {
  /* ── Core state from Zustand ── */
  const { 
    sessionId, 
    messages, 
    checklist, 
    xp, 
    totalXP,
    user,
    addMessage, 
    updateFromAgentResponse,
    isProvisioning,
    setProvisioning,
    logout
  } = useStore();

  const [isTyping, setIsTyping] = useState(false);
  const [isInitializing, setIsInitializing] = useState(!sessionId);

  const initStarted = React.useRef(false);

  /* ── 1. Session initialization ── */
  useEffect(() => {
    // If we have messages already, or already started init, don't re-init
    if (messages.length > 0 || initStarted.current) return;

    let cancelled = false;

    async function init() {
      if (!user || initStarted.current) return;
      initStarted.current = true;
      
      try {
        const data = await startSession({
          name: user?.name || 'Friend',
          role: 'unknown',
          seniority: 'unknown',
          stack: [],
          primaryStack: 'unknown',
        });

        if (cancelled) return;

        useStore.setState({ 
          sessionId: data.sessionId,
          checklist: data.session.checklist,
          xp: data.session.xp,
          totalXP: data.session.totalXP
        });

        // Conditional greeting message from Nexus
        const allTasksDone = data.session.checklist.length > 0 && data.session.checklist.every(item => item.completed);
        const isChampion = (data.session.xp >= 650) || allTasksDone;
        
        addMessage({
          role: 'agent',
          content: isChampion 
            ? `Welcome back, **Champion ${data.session.persona.name}**! Your onboarding protocols are fully executed.\n\nReady to dive into your analytics or head over to the HR Command Center?`
            : `Hey **${data.session.persona.name}**! 👋 I'm **Nexus**, your AI Onboarding Agent.

I'm currently scanning your professional background to build your custom roadmap. 

**Could you tell me what role you're joining today?** For example: "I'm a senior frontend dev" or "I'm a junior backend intern".`
        });
      } catch (err) {
        console.error('Failed to start session:', err);
        addMessage({
          role: 'agent',
          content: '⚠️ Could not connect to the backend. Make sure the server is running on `http://localhost:3001`.'
        });
      } finally {
        if (!cancelled) setIsInitializing(false);
      }
    }

    init();
    return () => { 
      cancelled = true; 
      initStarted.current = false;
    };
  }, [addMessage, user]);

  /* ── 1.5 Provisioning Trigger ── */
  useEffect(() => {
    if (checklist.length > 0 && checklist.every(item => item.completed) && !isProvisioning) {
      console.log("🎯 All tasks complete! Triggering provisioning sequence...");
      setProvisioning(true);
    }
  }, [checklist, isProvisioning, setProvisioning]);

  /* ── 2. Send message handler ── */
  const handleSendMessage = useCallback(async (text) => {
    if (!sessionId) return;

    // Optimistic: show user bubble immediately
    addMessage({ role: 'user', content: text });
    setIsTyping(true);

    try {
      const result = await sendMessage(sessionId, text);

      // Update store with AI response and new stats
      updateFromAgentResponse({
        messages: [...useStore.getState().messages, { role: 'agent', content: result.response }],
        xp: result.currentXp,
        totalXP: result.session?.totalXP,
        status: result.status,
        checklist: result.session && result.session.checklist 
          ? result.session.checklist 
          : useStore.getState().checklist.map(task =>
              result.completedTasks.includes(task.id)
                ? { ...task, completed: true }
                : task
            )
      });
    } catch (err) {
      console.error('Chat error:', err);
      addMessage({
        role: 'agent',
        content: '⚠️ Something went wrong reaching Nexus. Please try again.'
      });
    } finally {
      setIsTyping(false);
    }
  }, [sessionId, addMessage, updateFromAgentResponse]);

  /* ── Derived display values ── */
  const currentLevel = calculateLevel(xp, totalXP);
  const levelText = `LVL ${currentLevel.level} — ${currentLevel.levelName}`;
  const xpPercentage = Math.min((xp / (totalXP || 1)) * 100, 100);
  const xpDisplay = `${xp} / ${totalXP} XP`;

  /* ── Render ── */
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
      className="h-screen w-screen flex flex-col overflow-hidden"
    >
      <Header
        levelText={levelText}
        xpText={xpDisplay}
        xpPercentage={xpPercentage}
      />

      <div className="flex-1 flex overflow-hidden">
        {checklist.length > 0 ? (
          <Sidebar checklist={checklist} />
        ) : (
          <div className="w-80 bg-white dark:bg-[#0f172a] border-r border-slate-200 dark:border-white/10 p-6 flex flex-col">
            <div className={`p-4 rounded-2xl border transition-all ${xp > 0 ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-blue-500/10 border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.1)]'}`}>
              <p className={`text-xs font-black uppercase tracking-widest mb-2 ${xp > 0 ? 'text-emerald-500' : 'text-blue-500'}`}>
                {xp > 0 ? 'Status' : 'Engine Status'}
              </p>
              <h4 className="text-lg font-bold text-slate-800 dark:text-white">
                {xp > 0 ? 'Journey Complete' : 'AI Calibration'}
              </h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {xp > 0 
                  ? 'All onboarding protocols have been executed. Your access is now live!' 
                  : 'Nexus is waiting to identify your role. Please introduce yourself in the chat to begin.'}
              </p>
            </div>
            {xp > 0 && (
              <button 
                onClick={() => {
                  logout();
                  window.location.href = '/login';
                }}
                className="mt-auto w-full p-4 rounded-2xl bg-gradient-to-br from-[#00D4FF] to-[#7C3AED] text-white font-bold text-sm shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
              >
                Finalize & Logout (Demo HR)
              </button>
            )}
          </div>
        )}
        <ChatWindow
          messages={messages}
          onSendMessage={handleSendMessage}
          isTyping={isTyping}
          isProvisioning={isProvisioning}
        />
      </div>
    </motion.div>
  );
}

export default OnboardingPage;
