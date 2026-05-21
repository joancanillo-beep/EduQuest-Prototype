import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Lock, ArrowLeft, ArrowRight, Mail, Book, School, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

interface TeacherRegistrationProps {
  onBack: () => void;
  onRegister: (data: any) => void;
}

export const TeacherRegistration: React.FC<TeacherRegistrationProps> = ({ onBack, onRegister }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [middleInitial, setMiddleInitial] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    schoolName: '',
    subject: 'General Education',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [step, setStep] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) {
      if (firstName.trim() && lastName.trim() && formData.email.trim() && formData.schoolName.trim()) {
        setStep(2);
      }
    } else {
      const formattedInitial = middleInitial.trim() ? `${middleInitial.trim().toUpperCase().replace(/\.$/, '')}.` : '';
      const fullName = [firstName.trim(), formattedInitial, lastName.trim()].filter(Boolean).join(' ');
      onRegister({
        name: fullName,
        email: formData.email,
        schoolName: formData.schoolName,
        subject: formData.subject,
        username: formData.username,
        password: formData.password
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8E1] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative background Elements */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#E3BE19 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl w-full bg-white rounded-[3rem] custom-shadow p-0 relative z-10 border-4 border-brand-primary/5 overflow-hidden"
      >
        <button 
          onClick={onBack}
          className="absolute top-8 left-8 p-3 bg-white/20 hover:bg-white/40 rounded-2xl text-white transition-all z-20 backdrop-blur-sm border border-white/30"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="bg-brand-primary p-10 text-white text-center relative">
          <div className="inline-flex bg-white/20 p-4 rounded-2xl text-white mb-4 shadow-inner">
            <School size={32} />
          </div>
          <h2 className="text-3xl font-bubblegum leading-tight">Faculty Enrollment</h2>
          <p className="text-white/80 font-nunito text-lg">Join our community of academic vanguard</p>
          
          {/* Progress Indicator */}
          <div className="flex items-center justify-center gap-2 mt-6">
            <div className={`h-2 rounded-full transition-all duration-500 ${step === 1 ? 'w-12 bg-white' : 'w-3 bg-white/40'}`} />
            <div className={`h-2 rounded-full transition-all duration-500 ${step === 2 ? 'w-12 bg-white' : 'w-3 bg-white/40'}`} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-6">
          {step === 1 ? (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-12 gap-3">
                <div className="relative group col-span-5">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                  <input
                    type="text"
                    required
                    className="w-full pl-11 pr-3 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-base"
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="relative group col-span-3">
                  <input
                    type="text"
                    maxLength={2}
                    className="w-full px-2 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-base text-center"
                    placeholder="M.I."
                    value={middleInitial}
                    onChange={(e) => setMiddleInitial(e.target.value)}
                  />
                </div>
                <div className="relative group col-span-4">
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-base"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                  <input
                    type="email"
                    required
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-lg"
                    placeholder="Academic Email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <div className="relative group">
                  <School className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                  <input
                    type="text"
                    required
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-lg"
                    placeholder="Institution Name"
                    value={formData.schoolName}
                    onChange={(e) => setFormData({...formData, schoolName: e.target.value})}
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div>
                <div className="relative group">
                  <Book className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                  <select
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-lg appearance-none"
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                  >
                    <option>General Education</option>
                    <option>Mathematics</option>
                    <option>Language Arts</option>
                    <option>Sciences</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                  <input
                    type="text"
                    required
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-lg"
                    placeholder="Chosen Username"
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                  <input
                    type="password"
                    required
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-lg"
                    placeholder="Password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                </div>
                <div className="relative group">
                  <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                  <input
                    type="password"
                    required
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white transition-all outline-none font-nunito text-lg"
                    placeholder="Verify Password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  />
                </div>
              </div>
            </motion.div>
          )}

          <div className="pt-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-5 bg-brand-primary text-white rounded-[2rem] font-bold font-nunito text-xl shadow-[0_15px_35px_rgba(227,190,25,0.3)] hover:bg-brand-primary/90 hover:shadow-[0_20px_40_rgba(227,190,25,0.4)] active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              {step === 1 ? 'Next Step' : 'Complete Enrollment'}
              <ArrowRight size={24} />
            </motion.button>
            <button
              type="button"
              onClick={onBack}
              className="w-full py-2 text-gray-400 text-sm font-bold hover:text-brand-primary transition-all mt-2"
            >
              Already have an account? Sign In
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
