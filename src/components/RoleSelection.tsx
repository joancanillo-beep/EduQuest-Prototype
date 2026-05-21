import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap, BookOpen, Sparkles } from 'lucide-react';
import { UserRole } from '../types';

interface RoleSelectionProps {
  onSelect: (role: UserRole) => void;
}

export const RoleSelection: React.FC<RoleSelectionProps> = ({ onSelect }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-brand-secondary/10">
      <div className="max-w-4xl w-full text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-brand-primary text-white mb-4 custom-shadow">
            <Sparkles size={40} />
          </div>
          <h1 className="text-6xl md:text-7xl">EduQuest</h1>
          <p className="text-xl text-gray-600 font-nunito max-w-lg mx-auto">
            Choose your path and start your learning journey today!
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          <motion.button
            whileHover={{ scale: 1.05, translateY: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect('student')}
            className="group p-8 rounded-3xl bg-white border-4 border-transparent hover:border-brand-primary transition-all duration-300 custom-shadow flex flex-col items-center space-y-4"
          >
            <div className="w-24 h-24 rounded-full bg-brand-secondary/30 flex items-center justify-center text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors duration-300">
              <BookOpen size={48} />
            </div>
            <h2 className="text-3xl">I'm a Student</h2>
            <p className="text-sm font-nunito text-gray-500">I want to learn, play games, and earn rewards!</p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05, translateY: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect('teacher')}
            className="group p-8 rounded-3xl bg-white border-4 border-transparent hover:border-brand-primary transition-all duration-300 custom-shadow flex flex-col items-center space-y-4"
          >
            <div className="w-24 h-24 rounded-full bg-brand-secondary/30 flex items-center justify-center text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors duration-300">
              <GraduationCap size={48} />
            </div>
            <h2 className="text-3xl">I'm a Teacher</h2>
            <p className="text-sm font-nunito text-gray-500">I want to manage classes and track student progress.</p>
          </motion.button>
        </div>
      </div>
    </div>
  );
};
