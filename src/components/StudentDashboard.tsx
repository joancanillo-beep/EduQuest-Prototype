import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Calendar, CheckCircle2, Trophy, HelpCircle, ChevronRight, Star, X, BookOpen, Users, Sparkles, Map, ArrowLeft, Lock, ArrowRight } from 'lucide-react';
import { Module, Achievement, Student, LocationId } from '../types';
import { ACHIEVEMENTS, INITIAL_MODULES, ADVENTURE_LOCATIONS } from '../constants';
import { cn } from '../lib/utils';

interface StudentDashboardProps {
  onLogout: () => void;
  student: Student;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onLogout, student }) => {
  const [modules, setModules] = useState<Module[]>(INITIAL_MODULES);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [isStepComplete, setIsStepComplete] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showLocationComplete, setShowLocationComplete] = useState(false);
  const [points, setPoints] = useState(student.points);
  const [currentLocationId, setCurrentLocationId] = useState<LocationId>(student.currentLocationId);
  const [currentGradingPeriod, setCurrentGradingPeriod] = useState<1 | 2 | 3 | 4>(1);
  const [currentView, setCurrentView] = useState<'dashboard' | 'map' | 'location'>('dashboard');
  const [showAchievements, setShowAchievements] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(true);
  const [howToStep, setHowToStep] = useState(0);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<number | null>(5);

  // Filter locations by active grading period
  const filteredLocationsForPeriod = useMemo(() => 
    ADVENTURE_LOCATIONS.filter(l => l.gradingPeriod === currentGradingPeriod),
    [currentGradingPeriod]
  );

  const currentLocation = useMemo(() => 
    ADVENTURE_LOCATIONS.find(l => l.id === currentLocationId) || ADVENTURE_LOCATIONS[0]
  , [currentLocationId]);

  const filteredModules = useMemo(() => 
    modules.filter(m => m.locationId === currentLocationId),
    [modules, currentLocationId]
  );

  const locationProgress = useMemo(() => {
    const total = filteredModules.length;
    const completed = filteredModules.filter(m => m.isCompleted).length;
    return total > 0 ? (completed / total) * 100 : 0;
  }, [filteredModules]);

  const isLocationFinished = locationProgress === 100;

  const handleModuleClick = (module: Module) => {
    if (module.isLocked) return;
    setSelectedModule(module);
    setCurrentStepIndex(0);
    setSelectedOption(null);
    setFeedback(null);
    setIsStepComplete(false);
  };

  const handleOptionSelect = (option: string) => {
    if (feedback === 'correct') return;
    
    setSelectedOption(option);
    if (selectedModule?.steps[currentStepIndex].correctAnswer === option) {
      setFeedback('correct');
      setIsStepComplete(true);
    } else {
      setFeedback('wrong');
    }
  };

  const nextStep = () => {
    if (!selectedModule) return;
    
    if (currentStepIndex < selectedModule.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
      setSelectedOption(null);
      setFeedback(null);
      setIsStepComplete(false);
    } else {
      completeModule(selectedModule.id);
    }
  };

  const completeModule = (id: string) => {
    const updatedModules = modules.map((m) => {
      if (m.id === id) {
        return { ...m, isCompleted: true };
      }
      return m;
    });

    // Cross-location unlocking: find the NEXT module in the absolute sequence
    const currentIndex = modules.findIndex(m => m.id === id);
    let finalModules = updatedModules;
    if (currentIndex !== -1 && currentIndex < modules.length - 1) {
      const nextModuleId = modules[currentIndex + 1].id;
      finalModules = updatedModules.map(m => 
        m.id === nextModuleId ? { ...m, isLocked: false } : m
      );
    }

    setModules(finalModules);
    
    // Calculate total points for this module
    const modulePoints = selectedModule?.steps.reduce((acc, step) => acc + (step.points || 0), 0) || 150;
    setPoints(prev => prev + modulePoints);

    setSelectedModule(null);

    // Check if location is fully completed after this module
    const updatedFiltered = finalModules.filter(m => m.locationId === currentLocationId);
    const allDone = updatedFiltered.every(m => m.isCompleted);

    if (allDone) {
      setTimeout(() => setShowLocationComplete(true), 1500);
    } else {
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 3000);
    }
  };

  const handleLocationSelect = (locId: LocationId) => {
    // Basic unlock rule: a location is unlocked if the previous one is 100%
    const locIndex = ADVENTURE_LOCATIONS.findIndex(l => l.id === locId);
    const isUnlocked = ADVENTURE_LOCATIONS.slice(0, locIndex).every(prevLoc => {
      const locModules = modules.filter(m => m.locationId === prevLoc.id);
      return locModules.length > 0 && locModules.every(m => m.isCompleted);
    });

    if (isUnlocked) {
      setCurrentLocationId(locId);
      setCurrentView('location');
    }
  };

  const renderMainDashboard = () => (
    <div className="h-screen bg-[#FDF8E1] text-gray-800 flex flex-col overflow-hidden relative">
      {/* Interactive Brand Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#E3BE19 2px, transparent 2px)', backgroundSize: '40px 40px' }} />
        <motion.div animate={{ y: [-20, 20, -20], x: [-10, 10, -10] }} transition={{ repeat: Infinity, duration: 10 }} className="absolute h-64 w-64 rounded-full bg-brand-primary/5 blur-[100px] top-1/4 left-1/4" />
        <motion.div animate={{ y: [20, -20, 20], x: [10, -10, 10] }} transition={{ repeat: Infinity, duration: 12, delay: 1 }} className="absolute h-96 w-96 rounded-full bg-brand-secondary/5 blur-[120px] bottom-1/4 right-1/4" />
      </div>
      
      {/* Game HUD Top Bar */}
      <nav className="relative z-20 shrink-0 bg-white/80 backdrop-blur-xl border-b border-brand-primary/10 px-6 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-brand-primary p-2 rounded-xl shadow-lg shadow-brand-primary/20">
            <Sparkles size={20} className="text-white" />
          </div>
          <span className="font-bubblegum text-2xl tracking-tight text-brand-primary">EduQuest Pro</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-4 bg-brand-secondary/10 px-4 py-2 rounded-2xl border border-brand-primary/5">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest leading-none mb-1">Explorer Level</span>
              <span className="font-bubblegum text-xl leading-none text-gray-700">Lvl {student.level}</span>
            </div>
            <div className="w-px h-8 bg-brand-primary/20" />
            <div className="flex flex-col items-start">
              <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest leading-none mb-1">Total Expedition</span>
              <span className="font-bubblegum text-xl leading-none text-gray-700">{points} EXP</span>
            </div>
          </div>
          
          <button 
            onClick={onLogout}
            className="p-2.5 bg-white text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all border border-brand-primary/10"
          >
            <LogOut size={18} />
          </button>
        </div>
      </nav>

      <main className="flex-1 min-h-0 relative z-10 p-2 md:p-6 lg:p-8 flex flex-col gap-6 max-w-[1700px] mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-0">
          
          {/* Left Column: Explorer Identity & Calendar (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col gap-4 shrink-0">
            {/* Adventurer Profile & Care */}
            <div className="bg-white rounded-[2rem] border-4 border-brand-primary/5 p-6 shadow-lg flex flex-col items-center relative overflow-hidden shrink-0">
              <div className="relative mb-4 group">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-brand-secondary/20 p-1.5 border-4 border-white shadow-inner relative overflow-hidden"
                >
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-5xl md:text-6xl select-none transition-transform">
                    {student.avatar}
                  </div>
                </motion.div>
                <div className="absolute -bottom-1 -right-1 bg-brand-primary text-white w-9 h-9 rounded-full flex items-center justify-center font-bold border-2 border-white shadow-lg text-sm">
                  {student.level}
                </div>
              </div>
              
              <h2 className="text-2xl text-gray-800 m-0 text-center mb-0.5 font-bubblegum">{student.name}</h2>
              <p className="text-brand-primary font-nunito font-bold uppercase tracking-[0.2em] text-[8px] mb-4">Master Apprentice</p>
              
              <div className="w-full space-y-3">
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200 shadow-inner">
                  <motion.div initial={{ width: 0 }} animate={{ width: "75%" }} className="h-full bg-brand-primary" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-brand-secondary/5 p-1.5 rounded-xl border border-brand-primary/5 text-center">
                    <p className="text-brand-primary text-sm font-bubblegum m-0">{ACHIEVEMENTS.filter(a => a.isUnlocked).length} Badges</p>
                  </div>
                  <div className="bg-brand-secondary/5 p-1.5 rounded-xl border border-brand-primary/5 text-center">
                    <p className="text-brand-primary text-sm font-bubblegum m-0">5 Streak</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quest Guide Button */}
            <button 
              onClick={() => { setHowToStep(0); setShowHowToPlay(true); }}
              className="bg-white hover:bg-brand-secondary/5 p-3 rounded-[1.25rem] border-2 border-brand-primary/10 flex items-center gap-3 transition-all group shadow-sm shrink-0"
            >
              <div className="w-8 h-8 rounded-lg bg-brand-secondary/20 flex items-center justify-center text-brand-primary text-xl group-hover:scale-110 transition-transform">💡</div>
              <div className="text-left flex-1">
                <h4 className="text-gray-700 text-xs m-0 font-bold uppercase tracking-tight">Need help?</h4>
                <p className="text-gray-400 text-[9px] m-0 font-nunito">Read the Quest Guide</p>
              </div>
              <ChevronRight className="text-gray-300 group-hover:text-brand-primary transition-colors" size={16} />
            </button>

            {/* Quest Log / Calendar */}
            <div className="bg-white rounded-[1.5rem] border-4 border-brand-primary/5 p-4 shadow-lg flex flex-col shrink-0">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-lg m-0 flex items-center gap-1.5 text-gray-700 font-bubblegum">
                  <Calendar size={18} className="text-brand-primary" />
                  Quest Log
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-black text-brand-primary px-2 py-0.5 bg-brand-primary/5 rounded-full uppercase tracking-widest border border-brand-primary/10">May 2026</span>
                </div>
              </div>
              
              <div className="grid grid-cols-7 gap-1 mb-1.5">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
                  <div key={`${day}-${idx}`} className="text-[8px] font-black text-gray-400 text-center uppercase tracking-widest">{day}</div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 31 }, (_, i) => i + 1).map(date => {
                  const isCompleted = [1, 2, 4, 5].includes(date);
                  const isToday = date === 5;
                  const isSelected = selectedCalendarDate === date;
                  
                  return (
                    <button 
                      key={date}
                      onClick={() => setSelectedCalendarDate(date)}
                      className={cn(
                        "aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all border outline-none group text-[10px] font-bold",
                        isToday ? "bg-brand-primary border-brand-primary text-white shadow-md shadow-brand-primary/20 scale-105" : "bg-gray-50 border-transparent text-gray-400",
                        isCompleted && !isToday && "bg-brand-secondary/20 border-brand-primary/10 text-brand-primary",
                        isSelected && !isToday && "border-brand-primary/50 ring-2 ring-brand-primary/10",
                        !isToday && "hover:bg-brand-primary/10 hover:text-brand-primary"
                      )}
                    >
                      {date}
                      {isCompleted && (
                        <div className={cn("text-[5px] absolute bottom-0.5", isToday ? "text-white" : "text-brand-primary")}>
                          <Sparkles size={6} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedCalendarDate !== null && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  className="mt-3 p-2 bg-brand-secondary/5 rounded-xl border border-brand-primary/5"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[9px] font-black text-brand-primary uppercase tracking-widest mb-0.5">May {selectedCalendarDate}</p>
                      <p className="text-xs font-bold text-gray-700 m-0">
                        {[1, 2, 4, 5].includes(selectedCalendarDate) ? "Quest Completed! 🎉" : "Future Expedition"}
                      </p>
                    </div>
                    { [1, 2, 4, 5].includes(selectedCalendarDate) && <div className="text-xl">🏆</div> }
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Right Column: Mission Control & Achievements (lg:col-span-8) */}
          <div className="lg:col-span-8 flex flex-col gap-6 min-h-0">
            {/* Active Quest Banner */}
            <div className="relative flex-1 rounded-[3rem] overflow-hidden group border-8 border-white shadow-2xl flex flex-col">
              <div className={cn("absolute inset-0 transition-all duration-1000 group-hover:scale-105", currentLocation.bgClass)} />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
              
              <div className="relative h-full flex flex-col justify-end p-8 md:p-12">
                <div className="flex flex-col md:flex-row items-end justify-between gap-8">
                  <div className="space-y-4 max-w-xl">
                    <div className="flex gap-2">
                       <span className="bg-brand-primary text-[10px] font-black text-white px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">Current Quest</span>
                       <span className="bg-white/80 backdrop-blur-md text-[10px] font-black text-brand-primary px-3 py-1 rounded-full uppercase tracking-widest border border-brand-primary/10">Grading Period {currentGradingPeriod}</span>
                    </div>
                    <h3 className="text-5xl md:text-7xl text-gray-800 m-0 leading-[1.1] font-bubblegum drop-shadow-sm">
                      {currentLocation.name}
                    </h3>
                    <p className="text-lg text-gray-600 font-nunito leading-relaxed max-w-md">
                      The adventure continues! You've conquered <span className="text-brand-primary font-bold text-xl">{Math.round(locationProgress)}%</span> of this landscape. 
                      Complete your missions to earn <span className="font-black text-brand-primary">Grade Points</span> and legendary badges!
                    </p>
                    
                    <div className="flex gap-4 pt-4">
                      <button 
                        onClick={() => {
                          setCurrentView('location');
                          setShowAchievements(false);
                        }}
                        className="bg-brand-primary hover:bg-brand-primary/90 text-white px-10 py-5 rounded-2xl font-bold font-nunito text-xl shadow-xl shadow-brand-primary/30 transition-all flex items-center gap-3 active:scale-95 group/btn"
                      >
                        Resume Quest
                        <ArrowRight size={24} className="group-hover/btn:translate-x-1 transition-transform" />
                      </button>
                      <button 
                        onClick={() => setCurrentView('map')}
                        className="bg-white/80 backdrop-blur-sm text-brand-primary px-6 py-5 rounded-2xl font-bold font-nunito text-lg border-2 border-brand-primary/10 hover:bg-white transition-all active:scale-95 flex items-center gap-3 shadow-lg"
                      >
                        <Map size={24} /> View Map
                      </button>
                    </div>
                  </div>
                  
                  <motion.div 
                    initial={{ rotate: -15, y: 30 }}
                    animate={{ rotate: 0, y: 0 }}
                    className="text-[14rem] md:text-[20rem] filter drop-shadow-2xl hidden lg:block select-none pointer-events-none"
                  >
                    {currentLocation.icon}
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Achievement Bar / Recent Badges */}
            <div className="bg-white rounded-[2.5rem] border-4 border-brand-primary/5 p-6 flex flex-col md:flex-row items-center gap-6 shrink-0 shadow-xl">
              <div className="flex flex-col gap-1 shrink-0 text-center md:text-left">
                <h4 className="text-xl m-0 font-bubblegum text-gray-700 flex items-center gap-2 justify-center md:justify-start">
                  <Trophy size={20} className="text-brand-primary" />
                  Your Badges
                </h4>
                <p className="text-[10px] font-black text-brand-primary uppercase tracking-widest m-0 opacity-60">Collect 'em all!</p>
              </div>

              <div className="flex-1 flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {ACHIEVEMENTS.map(ach => (
                  <motion.div 
                    key={ach.id}
                    title={`${ach.title} (+${ach.points} pts)`}
                    whileHover={{ y: -5, scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowAchievements(true)}
                    className={cn(
                      "min-w-14 h-14 rounded-2xl flex items-center justify-center text-3xl transition-all border-2 shrink-0 cursor-pointer relative",
                      ach.isUnlocked ? "bg-white border-brand-primary/20 text-brand-primary shadow-md" : "bg-gray-50 border-gray-100 opacity-20 filter grayscale"
                    )}
                  >
                    {ach.icon}
                    {ach.points && ach.isUnlocked && (
                      <div className="absolute -top-1 -right-1 bg-brand-primary text-white text-[8px] font-black px-1.5 py-0.5 rounded-md shadow-sm border border-white">
                        +{ach.points}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
              
              <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAchievements(true)}
                className="bg-brand-primary text-white px-8 py-4 rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-brand-primary/20 hover:bg-brand-primary/90 transition-all shrink-0 cursor-pointer relative z-10"
              >
                Badge Gallery
              </motion.button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );


  const renderWorldMap = () => (
    <div className="fixed inset-0 z-[70] bg-[#FDF8E1] flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
      {/* Decorative Map Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#E3BE19 2px, transparent 2px)', backgroundSize: '40px 40px' }} />
      <motion.div animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 40, ease: "linear" }} className="absolute bottom-[-100px] left-[-100px] text-10xl opacity-5">🧭</motion.div>
      
      <button 
        onClick={() => setCurrentView('dashboard')}
        className="absolute top-6 left-6 p-4 bg-white rounded-2xl shadow-xl text-gray-500 hover:text-brand-primary transition-all flex items-center gap-2 font-bold font-nunito z-10 border-2 border-brand-primary/5"
      >
        <ArrowLeft size={20} />
        <span className="hidden sm:inline">Back to Dashboard</span>
      </button>

      <div className="text-center mb-8 md:mb-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-block bg-brand-primary text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 shadow-lg"
        >
          World Map
        </motion.div>
        <h2 className="text-5xl md:text-6xl text-gray-800 m-0 leading-tight">Adventure Awaits!</h2>
      </div>

      <div className="relative w-full max-w-6xl h-auto md:h-[500px] flex flex-col items-center justify-center gap-12">
        {/* Grading Period Switcher */}
        <div className="flex items-center bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-xl border-2 border-brand-primary/10 gap-1 z-20">
          {[1, 2, 3, 4].map((p) => (
            <button
              key={p}
              onClick={() => setCurrentGradingPeriod(p as 1 | 2 | 3 | 4)}
              className={cn(
                "px-4 md:px-6 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all",
                currentGradingPeriod === p ? "bg-brand-primary text-white shadow-lg scale-105" : "text-gray-400 hover:bg-brand-secondary/10"
              )}
            >
              {p}{p === 1 ? 'st' : p === 2 ? 'nd' : p === 3 ? 'rd' : 'th'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:flex flex-row gap-6 md:gap-12 items-center relative z-10 px-4">
          {filteredLocationsForPeriod.map((loc, idx) => {
            const globalIdx = ADVENTURE_LOCATIONS.findIndex(l => l.id === loc.id);
            const isUnlocked = globalIdx === 0 || modules
              .filter(m => m.locationId === ADVENTURE_LOCATIONS[globalIdx - 1].id)
              .every(m => m.isCompleted);

            const isCurrent = loc.id === currentLocationId;

            return (
              <motion.div 
                key={loc.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="relative"
              >
                {isCurrent && (
                  <motion.div 
                    animate={{ y: [0, -8, 0] }} 
                    transition={{ repeat: Infinity, duration: 2 }} 
                    className="absolute -top-10 left-1/2 -translate-x-1/2 z-20"
                  >
                    <div className="bg-brand-primary text-white text-[8px] px-3 py-1 rounded-full font-black uppercase tracking-[0.2em] shadow-xl border-2 border-white">
                      Current
                    </div>
                  </motion.div>
                )}
                
                <button 
                  onClick={() => handleLocationSelect(loc.id)}
                  disabled={!isUnlocked}
                  className={cn(
                    "w-32 h-32 md:w-52 md:h-52 rounded-[3.5rem] shadow-2xl flex flex-col items-center justify-center p-4 md:p-8 transition-all duration-500 relative bg-white border-[6px] md:border-[10px]",
                    isCurrent ? "border-brand-primary scale-110" : "border-white hover:border-brand-primary/30",
                    !isUnlocked && "opacity-60 grayscale cursor-not-allowed grayscale-[0.8]"
                  )}
                >
                  <span className={cn("text-5xl md:text-7xl mb-2 drop-shadow-md", isCurrent && "animate-bounce")}>
                    {loc.icon}
                  </span>
                  <span className="font-bubblegum text-lg md:text-2xl text-gray-700 whitespace-nowrap">
                    {loc.name.split(' ').pop()}
                  </span>
                  
                  {!isUnlocked && (
                    <div className="absolute inset-0 bg-gray-900/10 rounded-[3rem] flex items-center justify-center backdrop-blur-[1px]">
                      <div className="bg-gray-800/80 p-3 rounded-full text-white">
                        <Lock size={20} />
                      </div>
                    </div>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderAchievements = () => (
    <div className={cn(
      "fixed inset-0 z-50 flex flex-col items-center justify-center p-8 overflow-hidden transition-all duration-1000",
      currentLocationId === 'cave' ? "bg-indigo-950/98" : "bg-white/98"
    )}>
      {/* Immersive background for gallery */}
      <div className="absolute inset-0 opacity-10 pointer-events-none select-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              y: [0, -20, 0],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{ duration: 5 + Math.random() * 5, repeat: Infinity, delay: Math.random() * 5 }}
            className="absolute text-6xl"
            style={{ 
              left: Math.random() * 100 + '%', 
              top: Math.random() * 100 + '%' 
            }}
          >
            {currentLocation.pattern}
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl w-full h-full flex flex-col pt-12 relative z-10"
      >
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-4">
            <div className="bg-brand-primary p-4 rounded-3xl text-white custom-shadow">
              <Trophy size={40} />
            </div>
            <div>
              <h2 className={cn("text-5xl m-0", currentLocationId === 'cave' ? "text-white" : "text-gray-800")}>Badge Gallery</h2>
              <p className={cn("text-lg font-nunito font-semibold", currentLocationId === 'cave' ? "text-indigo-200" : "text-gray-500")}>Your legendary collection of honors!</p>
            </div>
          </div>
          <button 
            onClick={() => setShowAchievements(false)}
            className={cn(
              "p-4 rounded-2xl hover:bg-brand-primary hover:text-white transition-all shadow-lg",
              currentLocationId === 'cave' ? "bg-indigo-900/50 text-indigo-300" : "bg-gray-100 text-gray-400"
            )}
          >
            <X size={24} />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 overflow-y-auto pb-12 pr-4 custom-scrollbar">
          {ACHIEVEMENTS.map((ach, idx) => (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -10, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ delay: idx * 0.05 }}
              className={cn(
                "group relative p-8 rounded-[2.5rem] flex flex-col items-center justify-center text-center space-y-4 transition-all duration-500 border-4 shadow-xl cursor-default",
                ach.isUnlocked 
                  ? (currentLocationId === 'cave' 
                      ? "bg-indigo-900/60 border-brand-primary text-white scale-100" 
                      : "bg-white border-brand-primary text-gray-800 scale-100") 
                  : (currentLocationId === 'cave'
                      ? "bg-indigo-950/40 border-indigo-900 opacity-40 grayscale scale-95"
                      : "bg-gray-50 border-gray-100 opacity-50 grayscale scale-95")
              )}
            >
              <div className={cn(
                "w-24 h-24 rounded-full flex items-center justify-center text-5xl transition-transform duration-500 group-hover:scale-110 relative",
                ach.isUnlocked 
                  ? (currentLocationId === 'cave' ? "bg-indigo-500/30" : "bg-brand-primary/10") 
                  : (currentLocationId === 'cave' ? "bg-indigo-950" : "bg-gray-200")
              )}>
                {ach.icon}
                {ach.points && (
                  <div className="absolute -top-1 -right-1 bg-brand-primary text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg border-2 border-white">
                    +{ach.points}
                  </div>
                )}
              </div>
              <div>
                <h4 className={cn("text-xl m-0 font-bubblegum", currentLocationId === 'cave' ? "text-indigo-100" : "text-gray-800")}>{ach.title}</h4>
                <p className="text-[10px] font-black font-nunito text-brand-primary uppercase tracking-widest mt-1">
                  {ach.isUnlocked ? 'Earned' : 'Locked'}
                </p>
                {ach.points && (
                  <div className={cn(
                    "mt-2 text-[9px] font-bold py-1 px-3 rounded-full inline-block",
                    ach.isUnlocked 
                      ? "bg-brand-primary/10 text-brand-primary" 
                      : "bg-gray-200 text-gray-400"
                  )}>
                    Potential Grade: +{ach.points} pts
                  </div>
                )}
              </div>

              {!ach.isUnlocked && (
                <div className={cn("absolute top-6 right-6", currentLocationId === 'cave' ? "text-indigo-400" : "text-gray-300")}>
                  <Lock size={16} />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className={cn("min-h-screen transition-all duration-1000 relative overflow-hidden bg-gradient-to-b flex flex-col", currentLocation.gradient)}>
      {/* Immersive Background Decorations */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {/* Thematic Elements */}
        {currentLocationId === 'forest' && (
          <>
            <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 8 }} className="absolute bottom-0 left-0 w-full h-64 bg-emerald-900/10 blur-3xl rounded-t-full" />
            <div className="absolute top-20 left-10 text-8xl opacity-10">🌲</div>
            <div className="absolute top-40 right-20 text-9xl opacity-10">🌳</div>
            <div className="absolute bottom-20 left-1/4 text-7xl opacity-10">🍄</div>
          </>
        )}
        {currentLocationId === 'cave' && (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(99,102,241,0.15)_0%,_transparent_70%)]" />
            <div className="absolute top-10 left-1/3 text-7xl opacity-20">⛏️</div>
            <div className="absolute top-60 right-1/4 text-8xl opacity-20 rotate-45">💎</div>
            <div className="absolute bottom-40 left-20 text-6xl opacity-20">🔦</div>
          </>
        )}
        {currentLocationId === 'sky' && (
          <>
            <motion.div animate={{ x: [-20, 20, -20] }} transition={{ repeat: Infinity, duration: 20 }} className="absolute top-20 left-10 w-96 h-40 bg-white/40 blur-3xl rounded-full" />
            <motion.div animate={{ x: [20, -20, 20] }} transition={{ repeat: Infinity, duration: 25 }} className="absolute top-60 right-20 w-80 h-32 bg-white/30 blur-3xl rounded-full" />
            <div className="absolute top-1/4 left-1/2 text-9xl opacity-20">☁️</div>
            <div className="absolute bottom-1/4 right-1/3 text-8xl opacity-20">🌈</div>
          </>
        )}

        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0, 0.4, 0.2],
              x: Math.random() * 100 + '%', 
              y: Math.random() * 100 + '%',
              rotate: Math.random() * 360 
            }}
            transition={{ duration: 15 + Math.random() * 20, repeat: Infinity }}
            className="absolute text-3xl"
          >
            {currentLocation.pattern}
          </motion.div>
        ))}
      </div>

      {/* Header */}
      <header className={cn(
        "px-4 md:px-8 py-3 custom-shadow flex justify-between items-center sticky top-0 z-50 transition-all font-sans border-b backdrop-blur-md",
        currentLocationId === 'cave' ? "bg-indigo-950/80 text-white border-indigo-500/20" : "bg-white/90 text-gray-800 border-brand-primary/5"
      )}>
        <div 
          onClick={() => setCurrentView('dashboard')}
          className="flex items-center gap-2 cursor-pointer hover:scale-105 transition-transform"
        >
          <div className="bg-brand-primary p-2 rounded-xl text-white shadow-lg">
            <Sparkles size={20} />
          </div>
          <h2 className="text-2xl md:text-3xl m-0 hidden sm:block">EduQuest</h2>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
           <button 
             onClick={() => setCurrentView('dashboard')}
             className={cn(
               "flex items-center gap-2 px-4 md:px-6 py-2 rounded-xl border-2 transition-all font-nunito font-bold text-xs md:text-sm",
               currentLocationId === 'cave' ? "bg-indigo-500/20 border-indigo-400 text-white hover:bg-indigo-500/40" : "bg-white border-brand-primary/10 text-brand-primary hover:bg-brand-secondary/20"
             )}
           >
             <ChevronRight size={16} className="rotate-180" />
             <span className="hidden md:inline">Dashboard</span>
           </button>

           <button 
             onClick={() => setCurrentView('map')}
             className="flex items-center gap-2 bg-brand-primary text-white px-4 md:px-6 py-2 rounded-xl custom-shadow hover:bg-brand-primary/90 transition-all font-nunito font-bold text-xs md:text-sm"
           >
             <Map size={18} />
             <span className="hidden md:inline">World Map</span>
           </button>

           <div className="hidden lg:flex items-center gap-2 bg-brand-secondary/30 px-4 py-2 rounded-xl border border-brand-primary/20">
              <Star className="text-brand-primary" fill="currentColor" size={16} />
              <span className="font-nunito font-black text-brand-primary text-xs">{points} EXP</span>
           </div>
          
           <button 
            onClick={onLogout}
            className="p-2 md:p-3 bg-red-50 text-red-400 hover:text-red-500 hover:bg-red-100 rounded-xl transition-all"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center w-full py-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
        
        {/* Left Column: Companion Profile */}
        <div className="lg:col-span-3 space-y-6 relative z-1">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn("rounded-3xl p-6 custom-shadow text-center relative overflow-hidden transition-colors duration-1000", currentLocationId === 'cave' ? "bg-indigo-950/60 text-white border border-indigo-500/20" : "bg-white")}
          >
            <div className={cn("absolute top-0 left-0 w-full h-3", currentLocation.accent)} />
            
            <div className="relative inline-block mb-4 mt-2">
              <div className={cn("text-6xl w-28 h-28 rounded-full flex items-center justify-center border-4 relative z-1 transition-colors duration-1000", currentLocation.bgClass, "border-brand-primary/30")}>
                {student.avatar}
              </div>
              <motion.div 
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }} 
                transition={{ repeat: Infinity, duration: 3 }}
                className={cn("absolute -bottom-2 -left-2 p-2 rounded-full border-4 border-white text-white shadow-lg transition-colors duration-1000", currentLocation.color)}
              >
                <Trophy size={14} />
              </motion.div>
              <div className={cn("absolute -bottom-2 -right-2 text-white w-10 h-10 rounded-full flex items-center justify-center font-bubblegum text-xl custom-shadow border-4 border-white z-2 transition-colors duration-1000", currentLocation.color)}>
                {student.level}
              </div>
            </div>
            
            <h3 className="text-2xl mb-1">{student.name}</h3>
            <p className="text-xs font-nunito text-gray-400 font-bold uppercase tracking-widest mb-6">Expert {currentLocation.name.split(' ').slice(2).join(' ')} Guide</p>
            
            <div className="space-y-4 text-left">
              <div className={cn("p-4 rounded-2xl border transition-colors duration-1000", currentLocationId === 'cave' ? "bg-indigo-950/40 border-indigo-500/30" : "bg-brand-secondary/10 border-brand-primary/5")}>
                <p className={cn("text-[10px] font-black uppercase mb-2 transition-colors duration-1000", currentLocation.color.replace('bg-', 'text-'))}>World Progress</p>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs font-nunito">
                    <span className={cn("font-bold transition-colors", currentLocationId === 'cave' ? "text-indigo-200" : "text-gray-500")}>{currentLocation.name.split(' ').slice(2).join(' ')}</span>
                    <span className={cn("font-black", currentLocationId === 'cave' ? "text-white" : "text-gray-800")}>{Math.round(locationProgress)}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/60 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${locationProgress}%` }}
                      className={cn("h-full transition-all duration-1000", currentLocation.color)} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div 
            onClick={() => setShowAchievements(true)}
            className={cn("rounded-3xl p-6 custom-shadow space-y-4 transition-all duration-1000 cursor-pointer hover:translate-y-[-4px]", currentLocationId === 'cave' ? "bg-indigo-950/60 text-white border border-indigo-500/20" : "bg-white")}
          >
            <div className="flex items-center justify-between">
              <h4 className={cn("text-xl flex items-center gap-2", currentLocationId === 'cave' ? "text-indigo-200" : "text-gray-800")}>
                <Trophy size={20} className={cn("transition-colors", currentLocationId === 'cave' ? "text-yellow-400" : "text-brand-primary")} />
                Badges
              </h4>
              <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest">View All</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {ACHIEVEMENTS.map(ach => (
                <div 
                  key={ach.id} 
                  className={cn(
                    "aspect-square rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 border-2",
                    ach.isUnlocked 
                      ? (currentLocationId === 'cave' ? "bg-indigo-500/30 border-indigo-400 text-yellow-400" : "bg-brand-primary/10 border-brand-primary text-brand-primary")
                      : (currentLocationId === 'cave' ? "bg-indigo-900 border-indigo-800 opacity-20" : "bg-gray-50 border-gray-100 opacity-20")
                  )}
                  title={ach.title}
                >
                  {ach.icon}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center column: Quest Path */}
        <div className="lg:col-span-6 space-y-6">
          <div className={cn("p-8 rounded-[2rem] text-white custom-shadow relative overflow-hidden transition-colors duration-1000", currentLocation.color)}>
            <Sparkles className="absolute top-[-10px] right-[-10px] opacity-20 rotate-12" size={80} />
            <h3 className="text-4xl text-white mb-2">{currentLocation.name}</h3>
            <p className="text-white/80 font-nunito">{currentLocation.description}</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <AnimatePresence mode="wait">
              <motion.div 
                key={currentLocationId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {filteredModules.map((module, index) => (
                  <motion.div
                    key={module.id}
                    onClick={() => handleModuleClick(module)}
                    className={cn(
                      "relative group cursor-pointer bg-white p-6 rounded-3xl custom-shadow transition-all duration-300 border-4 flex gap-6",
                      module.isLocked ? "module-card-locked" : "border-transparent hover:border-brand-primary hover:translate-x-1",
                      module.isCompleted && "border-green-400"
                    )}
                  >
                    <div className={cn(
                      "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 text-3xl",
                      module.category === 'Reading' && "bg-blue-100 text-blue-600",
                      module.category === 'Numeracy' && "bg-green-100 text-green-600",
                      module.category === 'Science' && "bg-yellow-100 text-brand-primary",
                      module.category === 'Communication' && "bg-purple-100 text-purple-600",
                      module.isLocked && "bg-gray-100 text-gray-400"
                    )}>
                      {module.category === 'Reading' ? <BookOpen size={30} /> : 
                       module.category === 'Numeracy' ? <span className="font-bubblegum">123</span> :
                       module.category === 'Science' ? <Sparkles size={30} /> :
                       <Users size={30} />}
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-widest",
                          module.category === 'Reading' && "text-blue-500",
                          module.category === 'Numeracy' && "text-green-500",
                          module.category === 'Science' && "text-brand-primary",
                          module.category === 'Communication' && "text-purple-500",
                          module.isLocked && "text-gray-400"
                        )}>
                          {module.category} Quest
                        </span>
                        {module.isCompleted && <CheckCircle2 size={16} className="text-green-500" />}
                      </div>
                      <h4 className="text-2xl mb-1 leading-tight">{module.title}</h4>
                      <p className="text-xs font-nunito text-gray-500">{module.description}</p>
                    </div>
                    
                    <div className="flex items-center shrink-0">
                      {module.isLocked ? <Lock size={20} className="text-gray-300" /> : <ChevronRight className="text-brand-primary" />}
                    </div>
                  </motion.div>
                ))}

                {isLocationFinished && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-yellow-400 p-8 rounded-[2rem] text-center text-white custom-shadow border-4 border-white"
                  >
                    <Trophy size={48} className="mx-auto mb-4" />
                    <h3 className="text-3xl text-white mb-2">Location Cleared!</h3>
                    <p className="font-nunito mb-6">You've unlocked the path to the next land!</p>
                    <button 
                      onClick={() => setCurrentView('map')}
                      className="bg-white text-yellow-600 px-8 py-3 rounded-2xl font-bold font-nunito hover:bg-yellow-50 transition-colors"
                    >
                      Open the Map
                    </button>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right column: Task Log */}
        <div className="lg:col-span-3 space-y-6 text-left">
          <div className={cn("rounded-3xl p-6 custom-shadow space-y-4 transition-colors duration-1000", currentLocationId === 'cave' ? "bg-indigo-950/60 text-white border border-indigo-500/20" : "bg-white")}>
            <h4 className={cn("text-xl flex items-center gap-2", currentLocationId === 'cave' ? "text-indigo-200" : "text-gray-800")}>
              <CheckCircle2 size={20} className={cn("transition-colors", currentLocationId === 'cave' ? "text-green-400" : "text-brand-primary")} />
              Quest Log
            </h4>
            <div className="space-y-4">
              {filteredModules.slice(0, 3).map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className={cn(
                    "w-5 h-5 rounded-md border-2 mt-0.5 flex items-center justify-center shrink-0",
                    item.isCompleted ? "bg-green-500 border-green-500" : (currentLocationId === 'cave' ? "border-indigo-400" : "border-brand-primary")
                  )}>
                    {item.isCompleted && <CheckCircle2 size={12} className="text-white" />}
                  </div>
                  <span className={cn(
                    "text-xs font-nunito font-bold", 
                    item.isCompleted ? "text-gray-400 line-through" : (currentLocationId === 'cave' ? "text-indigo-100" : "text-gray-700")
                  )}>
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={cn("rounded-3xl p-6 custom-shadow space-y-4 transition-colors duration-1000", currentLocationId === 'cave' ? "bg-indigo-950/60 text-white border border-indigo-500/20" : "bg-white")}>
            <h4 className={cn("text-xl flex items-center gap-2", currentLocationId === 'cave' ? "text-indigo-200" : "text-gray-800")}>
              <Calendar size={20} className={cn("transition-colors", currentLocationId === 'cave' ? "text-indigo-400" : "text-brand-primary")} />
              Calendar
            </h4>
            <div className={cn("p-4 rounded-2xl text-center transition-colors", currentLocationId === 'cave' ? "bg-indigo-900/40" : "bg-brand-secondary/10")}>
              <p className={cn("text-3xl mb-0 font-bubblegum", currentLocationId === 'cave' ? "text-indigo-300" : "text-brand-primary")}>May 15</p>
              <p className="text-[10px] font-nunito font-bold text-gray-400 uppercase tracking-widest">Next Quiz Day</p>
            </div>
          </div>

          <div className="bg-brand-primary px-6 py-8 rounded-3xl text-center space-y-4 custom-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <HelpCircle size={64} />
            </div>
            <h4 className="text-xl text-white m-0">Need Help?</h4>
            <p className="text-xs font-nunito text-brand-secondary/80 font-bold">Ask a Guardian for help with your tasks!</p>
            <button 
              onClick={() => {
                setHowToStep(0);
                setShowHowToPlay(true);
              }}
              className="bg-white text-brand-primary px-4 py-2 rounded-xl text-xs font-bold font-nunito hover:bg-brand-secondary transition-colors"
            >
              Seek Guidance
            </button>
          </div>
        </div>
      </div>
    </main>

      {/* World Map View */}
      <AnimatePresence>
        {currentView === 'map' && renderWorldMap()}
      </AnimatePresence>

      {/* Main Dashboard Overlay */}
      <AnimatePresence>
        {currentView === 'dashboard' && (
          <div className="fixed inset-0 z-[60] overflow-hidden">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="h-full w-full"
            >
              {renderMainDashboard()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Achievements Overlay */}
      <AnimatePresence>
        {showAchievements && renderAchievements()}
      </AnimatePresence>

      {/* How to Play Overlay */}
      <AnimatePresence>
        {showHowToPlay && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 40 }}
              className="bg-white max-w-2xl w-full rounded-[3.5rem] overflow-hidden shadow-2xl border-8 border-brand-primary/10"
            >
              <div className="p-10 text-center space-y-8">
                <div className="flex justify-center">
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="text-8xl p-6 bg-brand-secondary/20 rounded-full"
                  >
                    {howToStep === 0 ? '🗺️' : howToStep === 1 ? '🎯' : howToStep === 2 ? '📝' : '⭐'}
                  </motion.div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-4xl text-gray-800">
                    {howToStep === 0 ? 'Find Your Path!' : 
                     howToStep === 1 ? 'Choose an Adventure!' : 
                     howToStep === 2 ? 'Solve the Quest!' : 
                     'Become a Legend!'}
                  </h3>
                  <p className="text-xl font-nunito text-gray-500 leading-relaxed max-w-sm mx-auto">
                    {howToStep === 0 ? "First, look at the Map! Click on a land to start your journey. Each place has its own magic!" : 
                     howToStep === 1 ? "In each land, there are Quests for Reading, Math, and Science. Click one to start play!" : 
                     howToStep === 2 ? "Read the stories and answer the questions. If you get it right, you win the challenge!" : 
                     "Every quest you finish gives you Stars. Collect stars to level up and win cool Badges!"}
                  </p>
                </div>

                <div className="flex justify-center gap-4 pt-4">
                  {howToStep > 0 && (
                    <button 
                      onClick={() => setHowToStep(howToStep - 1)}
                      className="px-8 py-4 rounded-2xl font-nunito font-bold text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      Back
                    </button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      if (howToStep < 3) setHowToStep(howToStep + 1);
                      else setShowHowToPlay(false);
                    }}
                    className="bg-brand-primary px-12 py-4 rounded-2xl font-nunito font-bold text-white custom-shadow hover:bg-brand-primary/90 transition-colors flex items-center gap-2 text-xl"
                  >
                    {howToStep < 3 ? 'Next Tip' : 'Ready to Start!'}
                    <ArrowRight size={20} />
                  </motion.button>
                </div>

                <div className="flex justify-center gap-2">
                  {[0, 1, 2, 3].map((s) => (
                    <div 
                      key={s} 
                      className={cn(
                        "w-2 h-2 rounded-full transition-all duration-300",
                        howToStep === s ? "w-8 bg-brand-primary" : "bg-gray-200"
                      )}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Module Content Modal */}
      <AnimatePresence>
        {selectedModule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[3rem] overflow-hidden custom-shadow border-8 border-brand-primary/10"
            >
              {/* Modal Header */}
              <div className={cn("p-8 pb-12 text-white relative", currentLocation.color)}>
                <button 
                  onClick={() => setSelectedModule(null)}
                  className="absolute top-6 right-6 p-3 bg-white/20 hover:bg-white/30 rounded-2xl transition-all text-white"
                >
                  <X size={20} />
                </button>
                <div className="flex items-center gap-3 mb-4">
                   <div className="bg-white/20 p-2 rounded-xl">
                      {selectedModule.category === 'Reading' ? <BookOpen size={20} /> : 
                       selectedModule.category === 'Numeracy' ? <span className="font-bubblegum text-sm">123</span> :
                       selectedModule.category === 'Science' ? <Sparkles size={20} /> :
                       <Users size={20} />}
                   </div>
                   <span className="text-xs font-black uppercase tracking-[0.2em]">{selectedModule.category} Adventure</span>
                </div>
                <h3 className="text-4xl text-white mb-2 leading-tight">{selectedModule.title}</h3>
                
                {/* Progress Bar in Modal */}
                <div className="absolute bottom-0 left-0 w-full h-2 bg-white/20">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStepIndex + 1) / selectedModule.steps.length) * 100}%` }}
                    className="h-full bg-white transition-all duration-500"
                  />
                </div>
              </div>
              
              <div className="p-10 space-y-8 min-h-[400px] flex flex-col">
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStepIndex}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      {selectedModule.steps[currentStepIndex].type === 'info' ? (
                        <div className="space-y-6">
                           <div className="text-6xl text-center mb-8">{currentLocation.icon}</div>
                           <p className="font-nunito text-2xl text-gray-700 leading-relaxed text-center font-medium">
                            {selectedModule.steps[currentStepIndex].content}
                           </p>
                        </div>
                      ) : (
                        <div className="space-y-8">
                          <div className="flex items-start gap-4 p-4 bg-brand-secondary/10 rounded-2xl border-2 border-brand-primary/10">
                             <div className="bg-brand-primary text-white p-3 rounded-xl flex-shrink-0">
                                <HelpCircle size={24} />
                             </div>
                             <p className="text-xl font-nunito font-bold text-gray-800 pt-1">
                                {selectedModule.steps[currentStepIndex].content}
                             </p>
                          </div>

                          <div className="grid grid-cols-1 gap-4">
                            {selectedModule.steps[currentStepIndex].options?.map((option, idx) => (
                              <motion.button
                                key={idx}
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleOptionSelect(option)}
                                className={cn(
                                  "p-5 rounded-2xl text-left font-nunito font-bold text-lg border-4 transition-all flex items-center justify-between group",
                                  selectedOption === option 
                                    ? (feedback === 'correct' ? "bg-green-50 border-green-500 text-green-700" : "bg-red-50 border-red-500 text-red-700")
                                    : "bg-white border-gray-100 text-gray-600 hover:border-brand-primary/30"
                                )}
                              >
                                <span>{option}</span>
                                {selectedOption === option && feedback === 'correct' && <CheckCircle2 size={24} className="text-green-500" />}
                                {selectedOption === option && feedback === 'wrong' && <X size={24} className="text-red-500" />}
                              </motion.button>
                            ))}
                          </div>
                          
                          {feedback === 'wrong' && (
                            <motion.p 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="text-red-500 text-center font-bold font-nunito"
                            >
                              Oops! Try again explorer! ✨
                            </motion.p>
                          )}
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex justify-between items-center pt-8 border-t border-gray-100">
                  <p className="text-xs font-nunito font-black text-gray-300 uppercase tracking-widest">
                    Step {currentStepIndex + 1} of {selectedModule.steps.length}
                  </p>
                  
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setSelectedModule(null)}
                      className="px-6 py-4 rounded-2xl font-nunito font-bold text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      Exit Quest
                    </button>
                    
                    {(selectedModule.steps[currentStepIndex].type === 'info' || isStepComplete) ? (
                      <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={nextStep}
                        className="bg-brand-primary px-10 py-4 rounded-2xl font-nunito font-bold text-white custom-shadow hover:bg-brand-primary/90 transition-colors flex items-center gap-2"
                      >
                        {currentStepIndex === selectedModule.steps.length - 1 ? (
                          <>Complete Quest <Sparkles size={20} /></>
                        ) : (
                          <>Continue Adventure <ArrowRight size={20} /></>
                        )}
                      </motion.button>
                    ) : (
                      <button 
                        disabled
                        className="bg-gray-100 px-10 py-4 rounded-2xl font-nunito font-bold text-gray-400 cursor-not-allowed border-2 border-gray-200"
                      >
                        Choose an answer!
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Level Up / Success Notification */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[60] bg-brand-primary text-white px-8 py-4 rounded-3xl custom-shadow flex items-center gap-4 border-4 border-white"
          >
            <div className="text-3xl text-yellow-300">🎉 Quest Complete!</div>
            <div className="h-8 w-px bg-white/30" />
            <p className="m-0 font-nunito font-bold tracking-wide">+150 EXP EARNED</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Location Completion Celebration */}
      <AnimatePresence>
        {showLocationComplete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-brand-primary/10 backdrop-blur-xl">
            <motion.div
              initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-white max-w-lg w-full rounded-[3.5rem] p-12 text-center custom-shadow border-8 border-brand-primary/20 relative"
            >
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 h-32 bg-white rounded-full flex items-center justify-center custom-shadow border-8 border-brand-primary/10">
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="text-6xl"
                >
                  🏆
                </motion.div>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="inline-block bg-brand-secondary/30 px-3 py-1 rounded-full text-brand-primary text-[10px] font-black uppercase tracking-widest mb-2"
                  >
                    Region Mastered!
                  </motion.div>
                  <h2 className="text-5xl text-gray-800 leading-tight">Amazing Work, Explorer!</h2>
                </div>

                <p className="text-lg font-nunito text-gray-500 leading-relaxed">
                  You have completed every quest in the <span className="font-bold text-brand-primary">{currentLocation.name}</span>. 
                  Your companion is so proud of you!
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-3xl">
                    <p className="text-2xl m-0 font-bubblegum text-brand-primary">100%</p>
                    <p className="text-[10px] font-nunito font-black uppercase text-gray-400">Accuracy</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-3xl">
                    <p className="text-2xl m-0 font-bubblegum text-brand-primary">{filteredModules.length}</p>
                    <p className="text-[10px] font-nunito font-black uppercase text-gray-400">Chapters</p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowLocationComplete(false);
                    setCurrentView('dashboard');
                  }}
                  className="w-full py-5 bg-brand-primary text-white rounded-[2rem] font-bold font-nunito text-xl custom-shadow hover:bg-brand-primary/90 transition-all flex items-center justify-center gap-3"
                >
                  <ArrowLeft size={24} />
                  Return to Dashboard
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
