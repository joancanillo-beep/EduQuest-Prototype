import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, User, Lock, ArrowRight, Gamepad2, Stars } from 'lucide-react';
import { Student } from '../types';
import { MOCK_STUDENTS } from '../constants';
import { cn } from '../lib/utils';

interface StudentLoginProps {
  onLogin: (student: Student) => void;
  students: Student[];
}

export const StudentLogin: React.FC<StudentLoginProps> = ({ onLogin, students }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login Check
    const student = students.find(s => 
      (s.username === username || s.name.toLowerCase().includes(username.toLowerCase())) 
    );

    if (student) {
      onLogin(student);
    } else {
      setError('Explorer not found! Check your ID and try again.');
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
          ✨
        </motion.div>
        <motion.div 
          animate={{ y: [-20, 20, -20] }} 
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute bottom-10 left-10 text-8xl"
        >
          🎒
        </motion.div>
      </div>

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-0 bg-white rounded-[3rem] custom-shadow overflow-hidden relative z-10 border-4 border-brand-primary/5">
        
        {/* Welcome Banner for New Accounts (The Requested Part) */}
        <div className="bg-brand-primary p-10 text-white flex flex-col justify-center items-center text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 2px, transparent 2px)', backgroundSize: '30px 30px' }} />
          
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white/20 p-5 rounded-3xl backdrop-blur-sm"
          >
            <Stars size={64} className="text-brand-secondary" />
          </motion.div>
          
          <div className="space-y-2">
            <h2 className="text-4xl font-bubblegum leading-tight">Ready to Begin?</h2>
            <p className="font-nunito text-white/80 text-base leading-relaxed">
              Your teacher registers and manages all explorer accounts. 
              Please ask your teacher for your username and secure pass-key to begin your quest!
            </p>
          </div>

          <div className="bg-white/10 px-5 py-4 rounded-2xl border border-white/25 text-center text-xs font-nunito font-semibold max-w-xs">
            ✨ Teacher-created accounts are preloaded with friendly custom companions!
          </div>
          
          <div className="pt-4 flex gap-2">
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-8 h-2 rounded-full bg-white" />
          </div>
        </div>

        {/* Login Area */}
        <div className="p-8 md:p-10 space-y-6 flex flex-col justify-center max-h-[90vh] overflow-y-auto custom-scrollbar">
          <div className="text-center space-y-1">
            <div className="inline-block bg-brand-secondary/20 p-2.5 rounded-2xl text-brand-primary mb-1">
              <Gamepad2 size={28} />
            </div>
            <h3 className="text-2xl text-gray-800 font-bubblegum">Return to Quest</h3>
            {students.length > 0 ? (
              <p className="text-gray-500 font-nunito text-xs leading-relaxed">
                Click your scholar companion profile below to enter the kingdom instantly!
              </p>
            ) : (
              <p className="text-gray-500 font-nunito text-xs">Enter your explorer credentials below</p>
            )}
          </div>

          {/* Quick Click Roster */}
          {students.length > 0 && (
            <div className="space-y-2">
              <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest block text-center">Active Scholars</span>
              <div className="grid grid-cols-2 gap-3 max-h-[220px] overflow-y-auto p-1 custom-scrollbar">
                {students.map((student) => (
                  <motion.button
                    key={student.id}
                    type="button"
                    whileHover={{ scale: 1.03, translateY: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onLogin(student)}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 hover:bg-brand-secondary/40 border-2 border-transparent hover:border-brand-primary/20 hover:shadow-md transition-all text-left cursor-pointer group"
                  >
                    <span className="text-3xl bg-white w-10 h-10 flex items-center justify-center rounded-xl shadow-sm border border-gray-100 group-hover:scale-110 transition-all">{student.avatar}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-slate-800 text-xs m-0 truncate leading-none mb-1">{student.name.split(' ')[0]}</p>
                      <p className="text-[8px] text-brand-primary font-extrabold m-0 uppercase tracking-tight">Lv {student.level} • {student.accuracy}%</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Manual Login Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-gray-100"></div>
            <span className="flex-shrink mx-3 text-[9px] text-gray-400 font-bold uppercase tracking-widest">Or enter with pass-key</span>
            <div className="flex-grow border-t border-gray-100"></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-3">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Explorer Name or Username"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-xs"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="password"
                  placeholder="Secret Pass-key"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-xs"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <motion.p 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-red-500 text-xs font-bold font-nunito text-center"
              >
                {error}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-4 bg-brand-primary text-white rounded-2xl font-bold font-nunito text-sm shadow-[0_10px_25px_rgba(227,190,25,0.25)] hover:bg-brand-primary/90 hover:shadow-[0_15px_30px_rgba(227,190,25,0.35)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Start Mission
              <ArrowRight size={18} />
            </motion.button>
          </form>

          <div className="pt-4 text-center">
            <p className="text-xs font-black text-gray-300 uppercase tracking-[0.2em]">Secure Explorer Access v1.4</p>
          </div>
        </div>

      </div>
    </div>
  );
};
