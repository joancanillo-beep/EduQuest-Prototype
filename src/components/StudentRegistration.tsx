import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, User, Hash, Lock, Users, ArrowRight } from 'lucide-react';

interface RegistrationData {
  name: string;
  age: string;
  section: string;
  username: string;
  password: string;
}

interface StudentRegistrationProps {
  onComplete: (data: RegistrationData) => void;
}

export const StudentRegistration: React.FC<StudentRegistrationProps> = ({ onComplete }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [middleInitial, setMiddleInitial] = useState('');
  const [formData, setFormData] = useState({
    age: '',
    section: '',
    username: '',
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      firstName.trim() && 
      lastName.trim() && 
      formData.age.trim() && 
      formData.section.trim() && 
      formData.username.trim() && 
      formData.password.trim()
    ) {
      const formattedInitial = middleInitial.trim() ? `${middleInitial.trim().toUpperCase().replace(/\.$/, '')}.` : '';
      const fullName = [firstName.trim(), formattedInitial, lastName.trim()].filter(Boolean).join(' ');
      onComplete({
        name: fullName,
        age: formData.age,
        section: formData.section,
        username: formData.username,
        password: formData.password,
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-brand-secondary/10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] custom-shadow overflow-hidden"
      >
        <div className="p-8 bg-brand-primary text-white text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 mb-4">
            <Sparkles size={32} />
          </div>
          <h2 className="text-3xl m-0 font-sans">Start Your Quest!</h2>
          <p className="text-sm font-nunito opacity-80 mt-2">Fill in your details to create your explorer account</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-3">
              <div className="relative col-span-5">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="First Name"
                  required
                  className="w-full pl-11 pr-3 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-sm"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="relative col-span-3">
                <input
                  type="text"
                  placeholder="M.I."
                  maxLength={2}
                  className="w-full px-2 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-sm text-center"
                  value={middleInitial}
                  onChange={(e) => setMiddleInitial(e.target.value)}
                />
              </div>
              <div className="relative col-span-4">
                <input
                  type="text"
                  placeholder="Last Name"
                  required
                  className="w-full px-3 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-sm"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="number"
                  placeholder="Age"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
              </div>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Section"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito"
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                />
              </div>
            </div>

            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Username"
                required
                className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="password"
                placeholder="Password"
                required
                className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full py-4 bg-brand-primary text-white rounded-2xl font-bold font-nunito flex items-center justify-center gap-2 shadow-[0_15px_35px_rgba(227,190,25,0.3)] hover:shadow-[0_20px_40px_rgba(227,190,25,0.4)] hover:bg-brand-primary/90 transition-all active:scale-95"
          >
            Continue to Avatar Selection <ArrowRight size={20} />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};
