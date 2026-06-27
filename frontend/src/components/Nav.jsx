import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, Hexagon, LogOut } from 'lucide-react';
import { useStore } from '../lib/store';

const Nav = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme, isAuthenticated, logout, user } = useStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const firstName = user?.name ? user.name.split(' ')[0] : '';

  return (
    <nav className="fixed top-0 w-full h-16 z-[100] bg-white dark:bg-[#0A0F1E]/80 backdrop-blur-md border-b border-slate-200 dark:border-nex-cyan/20 px-6 flex items-center justify-between transition-colors duration-300">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 group">
        <div className="relative flex items-center justify-center">
            <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute w-8 h-8 rounded-xl bg-nex-cyan/20 border border-nex-cyan/30 flex items-center justify-center"
            />
            <Hexagon className="w-6 h-6 text-nex-cyan relative z-10 fill-nex-cyan/10 group-hover:fill-nex-cyan/30 transition-all duration-500" />
        </div>
        <span className="font-['Syne'] font-extrabold text-xl text-slate-800 dark:text-white tracking-tight">
          Nexus<span className="text-nex-cyan">Onboard</span>
        </span>
      </Link>

      {/* Nav Links */}
      <div className="flex items-center gap-8">
        {isAuthenticated && (
          <div className="flex items-center gap-6 mr-4 border-r border-slate-200 dark:border-white/10 pr-6">
            {user?.role === 'employee' && (
              <NavLink 
                to="/onboard" 
                className={({ isActive }) => `
                  px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 border
                  ${isActive 
                    ? 'bg-nex-cyan/10 border-nex-cyan/30 text-nex-cyan shadow-[0_0_15px_rgba(0,212,255,0.15)]' 
                    : 'bg-transparent border-transparent text-slate-400 dark:text-white/30 hover:border-slate-200 dark:hover:border-white/10 hover:text-slate-700 dark:hover:text-white'}
                `}
              >
                Employee Portal
              </NavLink>
            )}
            {user?.role === 'hr' && (
              <NavLink 
                to="/hr" 
                className={({ isActive }) => `
                  px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 border
                  ${isActive 
                    ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]' 
                    : 'bg-transparent border-transparent text-slate-400 dark:text-white/30 hover:border-slate-200 dark:hover:border-white/10 hover:text-slate-700 dark:hover:text-white'}
                `}
              >
                HR Center
              </NavLink>
            )}
          </div>
        )}

        {/* Theme & Profile */}
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60 hover:text-nex-cyan dark:hover:text-nex-cyan transition-all"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </motion.button>

          {isAuthenticated ? (
            <>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleLogout}
                className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60 hover:text-red-500 dark:hover:text-red-500 transition-all"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </motion.button>
              
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-white/10">
                <span className="text-xs font-black text-slate-800 dark:text-white tracking-widest uppercase">
                  {firstName}
                </span>
              </div>
            </>
          ) : (
            <Link 
              to="/login"
              className="text-xs font-black uppercase tracking-widest px-4 py-2 rounded-lg bg-nex-cyan/10 text-nex-cyan hover:bg-nex-cyan hover:text-white transition-all border border-nex-cyan/20"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Nav;
