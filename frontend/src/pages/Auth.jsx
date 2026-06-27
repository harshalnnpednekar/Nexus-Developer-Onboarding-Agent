import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, UserPlus, Mail, Lock, User, Briefcase, ChevronRight, AlertCircle, ArrowLeft, Zap, Shield } from 'lucide-react';
import { useStore } from '../lib/store';
import { loginUser, registerUser, getUserSession } from '../lib/api';

const Auth = ({ initialRole, onBack, isEmbedded }) => {
    // Get role from URL search params if not provided via prop
    const searchParams = new URLSearchParams(window.location.search);
    const urlRole = searchParams.get('role');
    const defaultRole = initialRole || urlRole || 'employee';

    const [isLogin, setIsLogin] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        role: defaultRole === 'hr' ? 'hr' : 'employee'
    });

    const navigate = useNavigate();
    const { setUser, restoreSession } = useStore();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            let response;
            if (isLogin) {
                response = await loginUser({ email: formData.email, password: formData.password });
            } else {
                // Task: Strong Password Validation
                const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                if (!strongPasswordRegex.test(formData.password)) {
                    setError("Password must be 8+ chars with uppercase, number, and symbol.");
                    setIsLoading(false);
                    return;
                }
                
                response = await registerUser(formData);
                // If register successful, auto-login
                if (response.message) {
                    response = await loginUser({ email: formData.email, password: formData.password });
                }
            }

            if (response.token) {
                setUser(response.user, response.token);

                // Fetch and restore session progress
                try {
                    const sessionResp = await getUserSession();
                    if (sessionResp.activeSession) {
                        restoreSession(sessionResp.data);
                    }
                } catch (sErr) {
                    console.error("Failed to restore session:", sErr);
                }

                // Redirect based on role
                if (response.user.role === 'hr') {
                    navigate('/hr');
                } else {
                    navigate('/onboard');
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={`${isEmbedded ? 'py-6' : 'min-h-screen py-12'} flex items-center justify-center bg-transparent px-4`}>
            {!isEmbedded && (
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-600/20 rounded-full blur-[100px]" />
                    <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-600/20 rounded-full blur-[100px]" />
                </div>
            )}

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full"
            >
                {onBack && (
                    <motion.button 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={onBack || (() => navigate('/'))}
                        className="absolute -top-12 left-0 p-1 text-slate-400 dark:text-white/40 hover:text-nex-cyan transition-all group z-50 rounded-full hover:bg-black/5 dark:hover:bg-white/5"
                    >
                        <div className="w-10 h-10 rounded-full border border-slate-200 dark:border-white/10 flex items-center justify-center group-hover:border-nex-cyan/50 group-hover:bg-nex-cyan/10 transition-all">
                            <ArrowLeft className="w-5 h-5 translate-x-[-1px]" />
                        </div>
                    </motion.button>
                )}
                <div className="backdrop-blur-2xl bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden p-10 md:p-14">
                    <div className="text-center mb-10">
                        <motion.div 
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 mb-4"
                        >
                            <LogIn className="text-white w-8 h-8" />
                        </motion.div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:bg-clip-text dark:text-transparent dark:bg-gradient-to-r dark:from-white dark:to-white/60">
                            {isLogin ? 'Welcome Back' : 'Join Nexus'}
                        </h2>
                        <p className="text-slate-500 dark:text-white/40 mt-2">
                            {isLogin ? 'Sign in to continue your journey' : 'Start your futuristic onboarding experience'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <AnimatePresence mode="wait">
                            {!isLogin && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-5"
                                >
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                        <input
                                            type="text"
                                            name="name"
                                            required={!isLogin}
                                            placeholder="Full Name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:outline-none focus:border-purple-500 transition-colors"
                                        />
                                    </div>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleChange}
                                            className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500 transition-colors appearance-none"
                                        >
                                            <option value="employee" className="text-slate-900 bg-white dark:text-white dark:bg-slate-900">Employee</option>
                                            <option value="hr" className="text-slate-900 bg-white dark:text-white dark:bg-slate-900">HR Manager</option>
                                        </select>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                            <input
                                type="email"
                                name="email"
                                required
                                placeholder="Email Address"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:outline-none focus:border-purple-500 transition-colors"
                            />
                        </div>

                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                            <input
                                type="password"
                                name="password"
                                required
                                placeholder="Password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:outline-none focus:border-purple-500 transition-colors"
                            />
                        </div>

                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-3 rounded-lg border border-red-400/20"
                            >
                                <AlertCircle className="w-4 h-4" />
                                <span>{error}</span>
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] disabled:opacity-50"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <div className="flex items-center gap-2">
                                    <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                                    <ChevronRight className="w-5 h-5" />
                                </div>
                            )}
                        </button>
                    </form>

                    {isLogin && (
                        <div className="mt-8 pt-8 border-t border-slate-200 dark:border-white/10 text-center">
                            <div className="flex items-center justify-center gap-2 mb-6">
                                <Zap className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-white/30">Master Demo Shortcuts</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <motion.button
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, email: 'harshal@techcorp.io', password: 'Nexus@2026!' })}
                                    className="group relative px-4 py-5 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 overflow-hidden transition-all hover:border-nex-cyan/50 hover:shadow-[0_0_20px_rgba(0,212,255,0.15)] flex flex-col items-center gap-2"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-nex-cyan/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="w-10 h-10 rounded-xl bg-nex-cyan/10 flex items-center justify-center group-hover:bg-nex-cyan group-hover:text-white transition-all">
                                        <User className="w-5 h-5 text-nex-cyan group-hover:text-white transition-colors" />
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-xs font-black text-slate-700 dark:text-white uppercase tracking-tight">Employee Portal</span>
                                        <span className="text-[9px] opacity-40 font-medium tracking-tight block">harshal@techcorp.io</span>
                                    </div>
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, email: 'hr@techcorp.io', password: 'Nexus@2026!' })}
                                    className="group relative px-4 py-5 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 overflow-hidden transition-all hover:border-purple-500/50 hover:shadow-[0_0_20px_rgba(124,58,237,0.15)] flex flex-col items-center gap-2"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-all">
                                        <Shield className="w-5 h-5 text-purple-500 group-hover:text-white transition-colors" />
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-xs font-black text-slate-700 dark:text-white uppercase tracking-tight">HR Analytics</span>
                                        <span className="text-[9px] opacity-40 font-medium tracking-tight block">hr@techcorp.io</span>
                                    </div>
                                </motion.button>
                            </div>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white text-sm transition-colors"
                        >
                            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Auth;
