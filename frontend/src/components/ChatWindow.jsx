import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Typing Indicator (3 bouncing dots) ── */
const TypingIndicator = () => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-start"
    >
        <div className="flex items-start gap-2.5 max-w-[80%]">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="bg-slate-100 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-2xl rounded-tl-md px-5 py-4 shadow-sm">
                <div className="flex items-center gap-1.5">
                    <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
                        className="w-2 h-2 bg-slate-400 dark:bg-nex-cyan/60 rounded-full"
                    ></motion.div>
                    <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.1 }}
                        className="w-2 h-2 bg-slate-400 dark:bg-nex-cyan/60 rounded-full"
                    ></motion.div>
                    <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                        className="w-2 h-2 bg-slate-400 dark:bg-nex-cyan/60 rounded-full"
                    ></motion.div>
                </div>
            </div>
        </div>
    </motion.div>
);

import ToolProvisioner from './Onboarding/ToolProvisioner';

const ChatWindow = ({ messages, onSendMessage, isTyping, isProvisioning }) => {
    const [inputValue, setInputValue] = useState('');
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping, isProvisioning]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;
        onSendMessage(inputValue);
        setInputValue('');
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-transparent">
            {/* ── Message area ── */}
            <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8 space-y-5">
                <AnimatePresence initial={false}>
                    {messages.map((msg, idx) => {
                        const isUser = msg.role === 'user';
                        
                        // Cleanup logic to hide internal system tokens like bi_1, bi_2, or even censored placeholder tokens ****
                        const displayContent = isUser 
                            ? msg.content 
                            : msg.content
                                .replace(/\b[a-z]{2}_\d+\b/g, '') // Remove bi_1, bi_2
                                .replace(/\*\*\*\*/g, '')         // Remove ****
                                .replace(/,\s*,/g, ',')           // Cleanup double commas
                                .replace(/,\s*\./g, '.')          // Cleanup comma-dots
                                .replace(/\(\s*\)/g, '')          // Cleanup empty parens
                                .trim();

                        return (
                            <motion.div
                                layout
                                key={idx}
                                initial={{ opacity: 0, scale: 0.8, y: 20, x: isUser ? 20 : -20 }}
                                animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                            >
                                {!isUser && (
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center mr-2.5 mt-1 shadow-lg shadow-violet-500/25">
                                        <Sparkles className="w-4 h-4 text-white" />
                                    </div>
                                )}

                                <div
                                    className={`rounded-[2rem] transition-all duration-300 ${isUser
                                        ? 'max-w-[70%] md:max-w-[65%] px-7 py-5 bg-gradient-to-br from-[#00D4FF] to-[#7C3AED] text-white rounded-tr-md shadow-md shadow-blue-500/10'
                                        : 'max-w-[90%] md:max-w-[85%] px-10 py-9 bg-white dark:bg-[#1a1f3e] border border-slate-200 dark:border-[#00D4FF]/20 shadow-sm dark:shadow-[0_0_25px_rgba(34,211,238,0.12)] text-slate-700 dark:text-slate-200 rounded-tl-md'
                                        }`}
                                >
                                    {isUser ? (
                                        <p className="whitespace-pre-wrap font-bold leading-relaxed tracking-tight text-[15px] opacity-95">{displayContent}</p>
                                    ) : (
                                        <div className="prose prose-slate dark:prose-invert max-w-none 
                                            prose-p:leading-[1.9] prose-p:mb-10 prose-p:text-[15px]
                                            prose-li:mb-6 prose-li:leading-[1.8] prose-li:text-[15px]
                                            prose-headings:mb-8 prose-headings:mt-12 prose-headings:font-black prose-headings:tracking-tight
                                            prose-code:bg-slate-100 dark:prose-code:bg-white/10 
                                            prose-code:px-2.5 prose-code:py-1.5 prose-code:rounded-xl 
                                            prose-code:text-indigo-600 dark:prose-code:text-nex-cyan 
                                            prose-code:text-[13px] prose-code:font-bold 
                                            prose-strong:text-slate-900 dark:prose-strong:text-white prose-strong:font-extrabold
                                            prose-hr:border-slate-200 dark:prose-hr:border-white/10 prose-hr:my-12
                                            text-slate-600 dark:text-slate-300 font-medium tracking-wide">
                                            <ReactMarkdown>{displayContent}</ReactMarkdown>
                                        </div>
                                    )}
                                </div>

                                {isUser && (
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-[#1a1f3e] border border-slate-200 dark:border-white/10 flex items-center justify-center ml-2.5 mt-1 shadow-md">
                                        <User className="w-4 h-4 text-slate-600 dark:text-white" />
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>

                {isTyping && <TypingIndicator />}
                
                {/* Move Provisioning Hub INSIDE the scrollable area so it appears BELOW the chats */}
                {isProvisioning && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="py-10"
                    >
                        <ToolProvisioner />
                    </motion.div>
                )}
                
                <div ref={bottomRef} />
            </div>

            {/* ── Conditional footer: Only show Input if not provisioning ── */}
            {!isProvisioning && (
                <div className="px-4 pb-10 pt-3 text-center">
                    <form onSubmit={handleSend} className="max-w-4xl mx-auto px-2">
                        <motion.div
                            layout
                            className="relative flex items-center bg-white dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 rounded-[1.8rem] shadow-2xl overflow-hidden focus-within:border-nex-cyan/50 transition-all duration-300"
                        >
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="Message Nexus..."
                                className="flex-1 bg-transparent pl-7 pr-4 py-6 focus:outline-none text-[16px] text-slate-700 dark:text-white placeholder-slate-400 dark:placeholder-white/30 font-medium"
                            />
                            <button
                                type="submit"
                                disabled={!inputValue.trim()}
                                className="flex-shrink-0 m-2.5 p-3.5 bg-gradient-to-br from-[#00D4FF] to-[#7C3AED] text-white rounded-2xl hover:opacity-90 transition-all duration-200 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shadow-lg active:scale-95"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </motion.div>
                        <p className="inline-block text-[10px] text-slate-400 dark:text-white/30 mt-2.5 font-medium tracking-wide mx-auto">Nexus can make mistakes. Always verify important information.</p>
                    </form>
                </div>
            )}
        </div>
    );
};

export default ChatWindow;
