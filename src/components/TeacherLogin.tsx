import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, User, Lock, ArrowRight, GraduationCap, ClipboardList, ShieldCheck, Stars } from 'lucide-react';
import { Teacher } from '../types';
import { MOCK_TEACHERS } from '../constants';
import { cn } from '../lib/utils';

interface TeacherLoginProps {
  onLogin: (teacher: Teacher) => void;
  onGoToRegister: () => void;
}

export const TeacherLogin: React.FC<TeacherLoginProps> = ({ onLogin, onGoToRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const teacher = MOCK_TEACHERS.find(t => t.username === username);

    if (teacher) {
      onLogin(teacher);
    } else {
      setError('Sage not found! Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8E1] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background Elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 text-[15rem]"
        >
          🍎
        </motion.div>
        <motion.div 
          animate={{ y: [-20, 20, -20] }} 
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute bottom-10 left-10 text-8xl"
        >
          🎓
        </motion.div>
      </div>

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-0 bg-white rounded-[3rem] custom-shadow overflow-hidden relative z-10 border-4 border-brand-primary/5">
        
        {/* Welcome Banner for Teacher Onboarding */}
        <div className="bg-brand-primary p-10 text-white flex flex-col justify-center items-center text-center space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 2px, transparent 2px)', backgroundSize: '30px 30px' }} />
          
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white/20 p-5 rounded-3xl backdrop-blur-sm relative z-10"
          >
            <BookOpen size={64} className="text-brand-secondary" />
          </motion.div>
          
          <div className="space-y-2 relative z-10">
            <h2 className="text-4xl font-bubblegum leading-tight">Ready to Guide?</h2>
            <p className="font-nunito text-white/80 text-lg">Your sages and scholars are waiting. Request access to join our academic vanguard.</p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.preventDefault();
              onGoToRegister();
            }}
            className="bg-white text-brand-primary px-8 py-4 rounded-2xl font-bold font-nunito text-xl shadow-[0_10px_25px_rgba(0,0,0,0.1)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)] hover:bg-white active:bg-gray-100 transition-all flex items-center gap-2 border-2 border-white relative z-20 cursor-pointer"
          >
            Request Enrollment
            <ArrowRight size={20} />
          </motion.button>
          
          <div className="pt-4 flex gap-2 relative z-10">
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-8 h-2 rounded-full bg-white" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
          </div>
        </div>

        {/* Login Form */}
        <div className="p-10 md:p-12 space-y-8 flex flex-col justify-center">
          <div className="text-center space-y-2">
            <div className="inline-block bg-brand-secondary/20 p-3 rounded-2xl text-brand-primary mb-2">
              <GraduationCap size={32} />
            </div>
            <h3 className="text-3xl text-gray-800">Faculty Access</h3>
            <p className="text-gray-400 font-nunito text-sm">Enter your sage credentials portal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-4">
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                <input
                  type="text"
                  placeholder="Username"
                  required
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-lg"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                <input
                  type="password"
                  placeholder="Secret Pass-key"
                  required
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-lg"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <motion.p 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-red-500 text-sm font-bold font-nunito text-center"
              >
                {error}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-5 bg-brand-primary text-white rounded-[2rem] font-bold font-nunito text-xl shadow-[0_15px_35px_rgba(227,190,25,0.3)] hover:bg-brand-primary/90 hover:shadow-[0_20px_40px_rgba(227,190,25,0.4)] active:scale-95 transition-all flex items-center justify-center gap-3 mt-4 cursor-pointer"
            >
              Enter Workspace
              <ArrowRight size={24} />
            </motion.button>

            {/* Quick Login for Instant Demo Entry */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => {
                onLogin(MOCK_TEACHERS[0]);
              }}
              className="w-full py-4 bg-purple-50 hover:bg-purple-100/80 border-2 border-dashed border-purple-200 text-purple-700 rounded-[2rem] font-black font-nunito text-base transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <span>⚡ Quick Enter as Ms. Appleberry 👩‍🏫</span>
            </motion.button>

            <button
              type="button"
              onClick={onGoToRegister}
              className="w-full py-2 text-brand-primary text-sm font-bold hover:underline transition-all mt-2 cursor-pointer"
            >
              Don't have an account? Request Enrollment
            </button>
          </form>

          <div className="pt-4 text-center">
            <p className="text-xs font-black text-gray-300 uppercase tracking-[0.2em] flex items-center justify-center gap-2">
              <ShieldCheck size={12} />
              Secure Faculty Portal v2.4
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
