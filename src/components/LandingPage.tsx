import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles, GraduationCap, Leaf, Wind, Sun, Bird } from 'lucide-react';
import { useState, useEffect } from 'react';

interface LandingPageProps {
  onProceed: () => void;
}

export function LandingPage({ onProceed }: LandingPageProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#E6F3FF] flex flex-col items-center relative overflow-hidden font-quicksand">
      {/* Ghibli Sky & Meadows Background */}
      <div className="absolute inset-0 z-0">
        {/* Sky Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#87CEEB] via-[#B0E2FF] to-[#E0F7FA]" />
        
        {/* Painted Sun */}
        <motion.div 
          animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 right-[15%] w-32 h-32 bg-[#FFF9C4] rounded-full blur-[40px] opacity-60" 
        />

        {/* Rolling Hills (Painterly Layers) */}
        <div className="absolute bottom-0 w-full h-[50vh] z-10 overflow-hidden">
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute bottom-[-10%] left-[-10%] w-[120%] h-full bg-[#91C483] rounded-[100%] shadow-[0_-20px_60px_rgba(145,196,131,0.5)] rotate-[-2deg]" 
          />
          <motion.div 
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
            className="absolute bottom-[-15%] right-[-10%] w-[120%] h-[90%] bg-[#A8D19A] rounded-[100%] shadow-[0_-15px_40px_rgba(168,209,154,0.4)] rotate-[3deg]" 
          />
          <motion.div 
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.5, delay: 0.6, ease: "easeOut" }}
            className="absolute bottom-[-20%] left-[-5%] w-[110%] h-[80%] bg-[#C3E2BC] rounded-[100%]" 
          />
        </div>

        {/* Floating Leaves & Particles */}
        <AnimatePresence>
          {mounted && [...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ 
                x: -100, 
                y: Math.random() * 1000, 
                rotate: 0, 
                opacity: 0 
              }}
              animate={{ 
                x: 2000, 
                y: (Math.random() * 1000) - 200, 
                rotate: 720,
                opacity: [0, 0.6, 0]
              }}
              transition={{ 
                duration: 15 + Math.random() * 10, 
                repeat: Infinity, 
                delay: Math.random() * 20,
                ease: "linear"
              }}
              className="absolute pointer-events-none z-20 text-[#689F38]"
            >
              <Leaf size={16 + Math.random() * 20} className="fill-current opacity-40" />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Animated Clouds */}
        {[1, 2, 3].map((v) => (
          <motion.div
            key={v}
            animate={{ x: [-200, 2000] }}
            transition={{ duration: 60 + v * 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-[10%] opacity-40 select-none pointer-events-none text-[200px] whitespace-nowrap text-white filter blur-md"
            style={{ top: `${v * 15}%`, left: `-${v * 400}px` }}
          >
            ☁️
          </motion.div>
        ))}
      </div>

      <div className="relative z-30 flex flex-col items-center justify-center min-h-screen px-6 py-20 w-full max-w-5xl text-center">
        {/* Whimsical Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: "backOut" }}
          className="mb-8"
        >
          <div className="relative inline-block">
            <motion.div 
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 5, repeat: Infinity }}
              className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-[3rem] shadow-2xl border-[10px] border-[#FFF9C4] flex items-center justify-center text-7xl md:text-8xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-orange-50/50 to-transparent" />
              🏰
            </motion.div>
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -top-4 -right-4 text-4xl"
            >
              ✨
            </motion.div>
            <Bird className="absolute -bottom-2 -left-6 text-[#91C483] animate-bounce" size={32} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h1 className="text-7xl md:text-9xl font-bubblegum text-[#33691E] mb-4 drop-shadow-[0_2px_4px_rgba(255,255,255,0.8)]">
            EduQuest
          </h1>
          <p className="text-2xl md:text-3xl text-gray-700 font-medium mb-12 max-w-2xl mx-auto leading-relaxed italic opacity-80">
            A gentle breeze carries you toward a new discovery...
          </p>
        </motion.div>

        {/* Floating Content Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mb-16 px-4">
          {[
            { icon: <Wind className="text-blue-500" />, title: "Discovery", desc: "Uncover secrets hidden within the pages of wisdom." },
            { icon: <Sun className="text-orange-500" />, title: "Growth", desc: "Watch your knowledge bloom like a summer meadow." },
            { icon: <GraduationCap className="text-green-600" />, title: "Mastery", desc: "Earn your place among the legends of old." }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + (i * 0.2) }}
              whileHover={{ y: -8, rotate: Math.random() > 0.5 ? 1 : -1 }}
              className="bg-white/70 backdrop-blur-md p-8 rounded-[2.5rem] border-4 border-white shadow-lg hover:shadow-xl transition-all border-b-[12px] border-b-[#91C483]/20"
            >
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-inner border-2 border-[#F9FBE7]">
                {item.icon}
              </div>
              <h3 className="text-2xl font-bubblegum text-[#33691E] mb-2">{item.title}</h3>
              <p className="text-gray-600 leading-relaxed font-semibold text-sm">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Organic CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="relative group"
        >
          <div className="absolute inset-0 bg-[#A8D19A] rounded-full blur-[30px] opacity-30 group-hover:opacity-60 transition-opacity" />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onProceed}
            className="relative px-16 py-7 bg-brand-primary text-white rounded-[3rem] font-black text-3xl shadow-[0_20px_0_#C5A315] hover:shadow-[0_15px_0_#C5A315] active:shadow-[0_5px_0_#C5A315] active:translate-y-[5px] transition-all flex items-center gap-4 group overflow-hidden border-4 border-[#FFF59D]/30"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="relative z-10 flex items-center gap-4">
              Enter the Kingdom
              <ArrowRight size={36} className="group-hover:translate-x-3 transition-transform duration-300" />
            </span>
          </motion.button>
          
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute -top-12 -right-12 text-5xl pointer-events-none opacity-40"
          >
            🌻
          </motion.div>
        </motion.div>

        {/* Soft Footer Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 1.8 }}
          className="mt-12 text-[#1B5E20] font-bold text-xs tracking-widest uppercase flex items-center gap-2"
        >
          <Sparkles size={14} /> Created with wonder for explorers like you <Sparkles size={14} />
        </motion.p>
      </div>

      {/* Decorative Corner Props */}
      <motion.div 
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 4.5, repeat: Infinity }}
        className="fixed bottom-10 left-10 text-9xl opacity-10 pointer-events-none select-none"
      >
        🌳
      </motion.div>
      <motion.div 
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 5, repeat: Infinity }}
        className="fixed top-20 left-20 text-8xl opacity-10 pointer-events-none select-none"
      >
        🧺
      </motion.div>
    </div>
  );
}
