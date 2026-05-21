import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight } from 'lucide-react';

const AVATARS = [
  { icon: '🦁', name: 'Leo the Lion' },
  { icon: '🐧', name: 'Penny the Penguin' },
  { icon: '🐼', name: 'Poe the Panda' },
  { icon: '🐨', name: 'Kiki the Koala' },
  { icon: '🦊', name: 'Finley the Fox' },
  { icon: '🐰', name: 'Ruby the Rabbit' },
];

interface AvatarSelectionProps {
  onSelect: (avatar: { icon: string; name: string }) => void;
}

export const AvatarSelection: React.FC<AvatarSelectionProps> = ({ onSelect }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-brand-secondary/10">
      <div className="max-w-4xl w-full text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-primary text-white mb-2 custom-shadow">
            <Sparkles size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl">Choose Your Companion!</h1>
          <p className="text-lg text-gray-600 font-nunito max-w-md mx-auto">
            Which animal friend will guide you on your learning adventure today?
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {AVATARS.map((avatar, idx) => (
            <motion.button
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.05, translateY: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(avatar)}
              className="group p-6 rounded-[2.5rem] bg-white border-4 border-transparent hover:border-brand-primary transition-all duration-300 custom-shadow flex flex-col items-center space-y-3"
            >
              <div className="w-20 h-20 rounded-full bg-brand-secondary/20 flex items-center justify-center text-5xl group-hover:bg-brand-secondary/40 transition-colors">
                {avatar.icon}
              </div>
              <div className="space-y-1">
                <p className="text-xl font-bubblegum text-gray-800">{avatar.name.split(' ')[0]}</p>
                <div className="flex items-center gap-1 text-[10px] font-black text-brand-primary uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                  Select <ArrowRight size={10} />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};
