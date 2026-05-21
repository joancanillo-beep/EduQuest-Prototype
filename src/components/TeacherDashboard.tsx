import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, BarChart3 as BarChart, PieChart as PieChartIcon, 
  AlertCircle, ChevronRight, Search, Filter, ArrowLeft, ArrowRight,
  LayoutDashboard, BookOpen, UserCircle, LogOut, Sparkles, GraduationCap,
  CheckCircle, CheckCircle2, Calendar as CalendarIcon, Plus, Trash2, Edit3, Save, X, Settings, Award
} from 'lucide-react';
import { ResponsiveContainer, BarChart as ReBarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie, Rectangle } from 'recharts';
import { Student, Module, Teacher } from '../types';
import { MOCK_STUDENTS, INITIAL_MODULES, ADVENTURE_LOCATIONS } from '../constants';
import { cn } from '../lib/utils';
import { generateClassReport, SummaryReport } from '../services/geminiService';

// Chart Data
const LESSONS_DATA = [
  { name: '1st Grading', completed: 45, target: 50 },
  { name: '2nd Grading', completed: 32, target: 50 },
  { name: '3rd Grading', completed: 48, target: 50 },
  { name: '4th Grading', completed: 0, target: 50 },
];

const ACCURACY_DATA = [
  { name: 'Mastered', value: 65, color: '#E3BE19' },
  { name: 'Improving', value: 25, color: '#FFE866' },
  { name: 'Needs Support', value: 10, color: '#713F12' },
];

interface TeacherDashboardProps {
  onLogout: () => void;
  teacher: Teacher;
  students: Student[];
  onAddStudent: (student: Student) => void;
}

type ViewState = 'main' | 'section' | 'student' | 'analytics' | 'lessons' | 'calendar' | 'report';

interface TodoTask {
  id: string;
  text: string;
  completed: boolean;
  date: string;
}

const SECTIONS = [
  { id: 'a1', name: 'Section A-1', studentCount: 22 },
  { id: 'b2', name: 'Section B-2', studentCount: 20 },
];

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onLogout, teacher, students, onAddStudent }) => {
  const [view, setView] = useState<ViewState>('main');
  const [selectedSection, setSelectedSection] = useState(SECTIONS[0]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentFilter, setStudentFilter] = useState<'all' | 'needs-support'>('all');
  const [reportFocus, setReportFocus] = useState<'mastery' | 'engagement' | 'general'>('general');
  
  // Add Student states
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [studentFirstName, setStudentFirstName] = useState('');
  const [studentLastName, setStudentLastName] = useState('');
  const [studentMiddleInitial, setStudentMiddleInitial] = useState('');
  const [studentAge, setStudentAge] = useState('8');
  const [studentSection, setStudentSection] = useState(SECTIONS[0].name);
  const [studentUsername, setStudentUsername] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentAvatar, setStudentAvatar] = useState('🦁');
  
  // AI Report States
  const [report, setReport] = useState<SummaryReport | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  
  // New States for Management
  const [modules, setModules] = useState<Module[]>(INITIAL_MODULES);
  const [isEditingModule, setIsEditingModule] = useState<Module | null>(null);
  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  
  // Form State for Quests
  const [questForm, setQuestForm] = useState<Partial<Module>>({
    title: '',
    description: '',
    category: 'Reading',
    locationId: 'forest',
    steps: []
  });

  const handleOpenEdit = (module: Module) => {
    setIsEditingModule(module);
    setQuestForm({ ...module });
  };

  const handleOpenAdd = () => {
    setQuestForm({
      id: Date.now().toString(),
      title: '',
      description: '',
      category: 'Reading',
      locationId: 'forest',
      isLocked: true,
      isCompleted: false,
      content: '',
      steps: []
    });
    setShowAddModuleModal(true);
  };

  const handleAddQuestion = () => {
    const newStep: any = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'question',
      content: '',
      options: ['', '', ''],
      correctAnswer: '',
      points: 10
    };
    setQuestForm(prev => ({
      ...prev,
      steps: [...(prev.steps || []), newStep]
    }));
  };

  const handleAddInfo = () => {
    const newStep: any = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'info',
      content: '',
    };
    setQuestForm(prev => ({
      ...prev,
      steps: [...(prev.steps || []), newStep]
    }));
  };

  const updateStep = (id: string, updates: Partial<any>) => {
    setQuestForm(prev => ({
      ...prev,
      steps: prev.steps?.map(step => step.id === id ? { ...step, ...updates } : step)
    }));
  };

  const removeStep = (id: string) => {
    setQuestForm(prev => ({
      ...prev,
      steps: prev.steps?.filter(s => s.id !== id)
    }));
  };

  const saveQuest = () => {
    const location = ADVENTURE_LOCATIONS.find(l => l.id === questForm.locationId);
    const finalModule: Module = {
      ...(questForm as Module),
      gradingPeriod: location?.gradingPeriod || 1,
      content: questForm.content || questForm.description || '',
    };

    if (isEditingModule) {
      setModules(prev => prev.map(m => m.id === isEditingModule.id ? finalModule : m));
    } else {
      setModules(prev => [...prev, finalModule]);
    }
    setIsEditingModule(null);
    setShowAddModuleModal(false);
  };
  
  // Calendar States
  const [todos, setTodos] = useState<TodoTask[]>([
    { id: '1', text: 'Review Mathematics Quiz results', completed: false, date: new Date().toISOString().split('T')[0] },
    { id: '2', text: 'Preparation for Parent-Teacher Meeting', completed: true, date: new Date(Date.now() + 86400000).toISOString().split('T')[0] },
    { id: '3', text: 'Update Science curriculum modules', completed: false, date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0] },
  ]);
  const [newTodo, setNewTodo] = useState('');

  const stats = [
    { label: 'Total Students', value: selectedSection.studentCount.toString(), icon: Users, color: 'bg-brand-primary/10 text-brand-primary', target: 'section', filter: 'all' },
    { label: 'Total Quests', value: modules.length.toString(), icon: BookOpen, color: 'bg-brand-primary/10 text-brand-primary', target: 'lessons' },
    { label: 'Class Accuracy', value: '84%', icon: BarChart, color: 'bg-brand-primary/10 text-brand-primary', target: 'analytics' },
    { label: 'Calendar Tasks', value: todos.filter(t => !t.completed).length.toString(), icon: CalendarIcon, color: 'bg-brand-primary/10 text-brand-primary', target: 'calendar' },
  ];

  const handleDeleteModule = (id: string) => {
    setModules(prev => prev.filter(m => m.id !== id));
  };

  const handleToggleTodo = (id: string) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleAddTodo = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTodo.trim()) return;
    const task: TodoTask = {
      id: Date.now().toString(),
      text: newTodo,
      completed: false,
      date: new Date().toISOString().split('T')[0]
    };
    setTodos(prev => [task, ...prev]);
    setNewTodo('');
  };

  const renderLessonManagementView = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col min-h-0 overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setView('main')}
            className="p-2 bg-white rounded-xl custom-shadow hover:bg-brand-secondary/20 transition-all text-gray-500"
          >
            <ArrowLeft size={16} />
          </button>
          <h1 className="text-4xl font-black text-gray-900 font-sans m-0 tracking-tight">Curriculum Inventory</h1>
          <p className="text-gray-600 font-nunito font-bold mt-1">Manage learning modules and assessment criteria</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-brand-primary text-gray-900 px-6 py-3 rounded-xl shadow-lg shadow-brand-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-black uppercase tracking-widest"
        >
          <Plus size={18} />
          Create Module
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar min-h-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((module) => (
            <motion.div 
              key={module.id}
              layoutId={module.id}
              className="bg-white p-4 rounded-3xl custom-shadow border-2 border-transparent hover:border-brand-primary/20 transition-all group flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <div className="bg-brand-secondary/30 p-2 rounded-lg text-brand-primary">
                    {module.category === 'Reading' ? <BookOpen size={18} /> : <Sparkles size={18} />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-base m-0 leading-tight truncate">{module.title}</h4>
                    <p className="text-xs uppercase font-black text-brand-primary tracking-widest">{module.category}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => handleOpenEdit(module)}
                    className="p-1.5 text-gray-400 hover:text-brand-primary transition-colors"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button 
                    onClick={() => handleDeleteModule(module.id)}
                    className="p-1.5 text-gray-400 hover:text-brand-primary transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <p className="text-sm font-nunito text-gray-600 line-clamp-2 h-10 mb-4 font-bold">
                {module.description}
              </p>

              <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-50">
                <div className="flex items-center gap-1.5 text-xs font-black font-nunito text-gray-400 uppercase">
                  <LayoutDashboard size={10} />
                  {ADVENTURE_LOCATIONS.find(l => l.id === module.locationId)?.name.split(' ').slice(2).join(' ')}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderAddStudentModal = () => {
    const handleSaveStudent = (e: React.FormEvent) => {
      e.preventDefault();
      if (!studentFirstName.trim() || !studentLastName.trim()) {
        alert('Please fill out first and last names!');
        return;
      }

      const middleInitialFormatted = studentMiddleInitial.trim()
        ? `${studentMiddleInitial.trim().toUpperCase().replace(/\.$/, '')}.`
        : '';
      const fullName = [studentFirstName.trim(), middleInitialFormatted, studentLastName.trim()].filter(Boolean).join(' ');

      const calculatedUsername = studentUsername.trim() || `${studentFirstName.trim().toLowerCase()}${Math.floor(100 + Math.random() * 900)}`;
      const calculatedPassword = studentPassword.trim() || '123456';

      const newStudent: Student = {
        id: `s-${Date.now()}`,
        name: fullName,
        username: calculatedUsername,
        password: calculatedPassword,
        avatar: studentAvatar,
        level: 1,
        progress: 0,
        points: 0,
        currentLocationId: 'forest',
        completedModules: [],
        lastActive: new Date().toISOString().split('T')[0],
        accuracy: 100,
        age: parseInt(studentAge) || 8,
        section: studentSection,
      };

      onAddStudent(newStudent);
      setShowAddStudentModal(false);
    };

    const AVAILABLE_AVATARS = [
      { emoji: '🦁', title: 'Leo the Lion' },
      { emoji: '🐧', title: 'Penny the Penguin' },
      { emoji: '🐼', title: 'Bao the Panda' },
      { emoji: '🐨', title: 'Koko the Koala' },
      { emoji: '🦊', title: 'Felix the Fox' },
      { emoji: '🐰', title: 'Rosie the Rabbit' },
      { emoji: '🐯', title: 'Toby the Tiger' },
      { emoji: '🦉', title: 'Oliver the Owl' },
    ];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowAddStudentModal(false)}
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="bg-white w-full max-w-2xl max-h-[90vh] rounded-[2rem] p-0 flex flex-col shadow-2xl relative overflow-hidden font-sans"
        >
          {/* Modal Header */}
          <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <div>
              <h3 className="text-2xl font-black text-gray-900 m-0 leading-tight">
                Add Student Account
              </h3>
              <p className="text-xs text-slate-400 font-nunito font-bold mt-1">Register a new explorer so they can choose quests and start learning!</p>
            </div>
            <button 
              type="button"
              onClick={() => setShowAddStudentModal(false)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all font-nunito"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSaveStudent} className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-6 bg-white">
            
            {/* Student Full Name Inputs */}
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Scholar Name (First Name, Middle Initial, Last Name)</label>
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-5">
                  <input 
                    type="text" 
                    value={studentFirstName}
                    onChange={(e) => setStudentFirstName(e.target.value)}
                    required
                    placeholder="First Name"
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 font-nunito font-bold focus:bg-white focus:ring-2 ring-brand-primary/10 outline-none transition-all placeholder:text-gray-400 text-sm"
                  />
                </div>
                <div className="col-span-3">
                  <input 
                    type="text" 
                    value={studentMiddleInitial}
                    onChange={(e) => setStudentMiddleInitial(e.target.value.slice(0, 2))}
                    maxLength={2}
                    placeholder="M.I."
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 font-nunito font-bold focus:bg-white focus:ring-2 ring-brand-primary/10 text-center outline-none transition-all placeholder:text-gray-400 text-sm"
                  />
                </div>
                <div className="col-span-4">
                  <input 
                    type="text" 
                    value={studentLastName}
                    onChange={(e) => setStudentLastName(e.target.value)}
                    required
                    placeholder="Last Name"
                    className="w-full px-3 py-3 bg-gray-50 rounded-xl border border-gray-200 font-nunito font-bold focus:bg-white focus:ring-2 ring-brand-primary/10 outline-none transition-all placeholder:text-gray-400 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* School details (Age & Section) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Age</label>
                <input 
                  type="number" 
                  value={studentAge}
                  onChange={(e) => setStudentAge(e.target.value)}
                  required
                  min="4"
                  max="18"
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 font-nunito font-bold focus:bg-white focus:ring-2 ring-brand-primary/10 outline-none transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Assigned Class Section</label>
                <select 
                  value={studentSection}
                  onChange={(e) => setStudentSection(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 font-nunito font-bold focus:bg-white focus:ring-2 ring-brand-primary/10 outline-none transition-all cursor-pointer text-sm"
                >
                  {SECTIONS.map(sec => (
                    <option key={sec.id} value={sec.name}>{sec.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Account Credentials */}
            <div className="bg-brand-secondary/20 p-5 rounded-2xl border border-brand-primary/10 space-y-4">
              <span className="text-[10px] font-black tracking-widest uppercase text-brand-primary block">Secure Account Credentials</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-2 font-nunito">Explorer Username</label>
                  <input 
                    type="text" 
                    value={studentUsername}
                    onChange={(e) => setStudentUsername(e.target.value)}
                    placeholder="Auto-generated if left blank"
                    className="w-full px-4 py-2.5 bg-white rounded-xl border border-gray-200 font-nunito font-semibold focus:ring-2 ring-brand-primary/10 outline-none transition-all text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-2 font-nunito">Secret Pass-key (Password)</label>
                  <input 
                    type="text" 
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                    placeholder="Defaults to '123456'"
                    className="w-full px-4 py-2.5 bg-white rounded-xl border border-gray-200 font-nunito font-semibold focus:ring-2 ring-brand-primary/10 outline-none transition-all text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Avatar selection */}
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 font-sans">Select Guardian Companion (Avatar)</label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                {AVAILABLE_AVATARS.map((av) => (
                  <button
                    key={av.emoji}
                    type="button"
                    onClick={() => setStudentAvatar(av.emoji)}
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all hover:scale-105 active:scale-95 cursor-pointer",
                      studentAvatar === av.emoji 
                        ? "border-brand-primary bg-brand-secondary/30 shadow-[0_5px_15px_rgba(227,190,25,0.2)]" 
                        : "border-gray-100 bg-gray-50 hover:border-gray-200"
                    )}
                  >
                    <span className="text-3xl">{av.emoji}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold font-nunito text-xs hover:bg-gray-200 transition-all uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-brand-primary text-white font-bold font-nunito text-xs rounded-xl hover:bg-brand-primary/90 transition-all uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-brand-primary/10 cursor-pointer"
              >
                <Plus size={14} /> Add Explorer Scholar
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    );
  };

  const renderQuestModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-10">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => { setIsEditingModule(null); setShowAddModuleModal(false); }}
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl p-0 flex flex-col shadow-2xl relative overflow-hidden font-sans"
      >
        {/* Modal Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h3 className="text-2xl font-black text-gray-900 m-0 leading-tight">
              {isEditingModule ? 'Edit Curriculum Module' : 'Create New Curriculum Module'}
            </h3>
            <p className="text-sm text-gray-600 font-nunito font-bold mt-1">Define quest details and interactive challenges</p>
          </div>
          <button 
            onClick={() => { setIsEditingModule(null); setShowAddModuleModal(false); }}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8 bg-white">
          {/* Basic Info Section */}
          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <label className="block text-sm font-black text-brand-primary uppercase tracking-widest mb-2">Module Title</label>
                <input 
                  type="text" 
                  value={questForm.title}
                  onChange={(e) => setQuestForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Introduction to Fractions"
                  className="w-full px-4 py-3 bg-brand-secondary rounded-xl border border-brand-primary/10 font-nunito font-bold focus:ring-2 ring-brand-primary/20 outline-none transition-all placeholder:text-brand-primary/30 text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-2">Subject Category</label>
                <select 
                  value={questForm.category}
                  onChange={(e) => setQuestForm(prev => ({ ...prev, category: e.target.value as any }))}
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 font-nunito font-bold focus:ring-2 ring-brand-primary/20 outline-none transition-all cursor-pointer text-base"
                >
                  <option>Reading</option>
                  <option>Numeracy</option>
                  <option>Science</option>
                  <option>Communication</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-2">Adventure Map Location</label>
                <select 
                  value={questForm.locationId}
                  onChange={(e) => setQuestForm(prev => ({ ...prev, locationId: e.target.value as any }))}
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 font-nunito font-bold focus:ring-2 ring-brand-primary/20 outline-none transition-all cursor-pointer text-base"
                >
                  {ADVENTURE_LOCATIONS.map(loc => <option key={loc.id} value={loc.id}>{loc.name.split(' ').slice(2).join(' ')}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-2">Brief Summary</label>
              <textarea 
                value={questForm.description}
                onChange={(e) => setQuestForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="What will students learn in this quest?"
                className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 font-nunito font-bold focus:ring-2 ring-brand-primary/20 outline-none h-24 resize-none transition-all placeholder:text-gray-300 text-base"
              />
            </div>
          </section>

          {/* Curriculum Builder Section */}
          <section className="pt-8 border-t border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h4 className="text-base font-black text-gray-900 uppercase tracking-widest m-0 leading-none">Curriculum Steps</h4>
                <p className="text-xs text-gray-500 font-nunito font-bold mt-1 uppercase tracking-tight">Add information or interactive test items</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleAddInfo}
                  className="flex items-center gap-2 text-xs font-black uppercase tracking-wider bg-gray-100 text-gray-600 px-4 py-2 rounded-xl hover:bg-gray-200 transition-all"
                >
                  <BookOpen size={14} /> Add Content
                </button>
                <button 
                  onClick={handleAddQuestion}
                  className="flex items-center gap-2 text-xs font-black uppercase tracking-wider bg-brand-primary/10 text-brand-primary px-4 py-2 rounded-xl border border-brand-primary/20 hover:bg-brand-primary/20 transition-all"
                >
                  <Plus size={14} /> Add Quiz Item
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {questForm.steps?.map((step, idx) => (
                <div key={step.id} className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm relative group hover:border-brand-primary/30 transition-all">
                  <button 
                    onClick={() => removeStep(step.id)}
                    className="absolute top-6 right-6 text-gray-300 hover:text-brand-primary transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                  
                  <div className="flex items-center gap-3 mb-6">
                    <span className="w-10 h-10 bg-gray-900 text-white text-sm rounded-xl flex items-center justify-center font-black">
                      {idx + 1}
                    </span>
                    <span className={cn(
                      "text-xs font-black uppercase px-3 py-1 rounded-lg border",
                      step.type === 'question' ? "bg-brand-primary/5 text-brand-primary border-brand-primary/20" : "bg-gray-50 text-gray-500 border-gray-200"
                    )}>
                      {step.type === 'question' ? 'Interactive Quiz' : 'Learning Material'}
                    </span>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                        {step.type === 'question' ? 'Question Prompt' : 'Instructional Content'}
                      </label>
                      <textarea 
                        value={step.content}
                        onChange={(e) => updateStep(step.id, { content: e.target.value })}
                        placeholder={step.type === 'question' ? "What is the capital of...?" : "Explain the concept here..."}
                        className="w-full px-5 py-4 text-base bg-gray-50 rounded-xl border border-gray-100 font-nunito font-bold focus:ring-2 ring-brand-primary/20 outline-none min-h-24 resize-none transition-all"
                      />
                    </div>

                    {step.type === 'question' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-gray-50/50 rounded-2xl border border-gray-100">
                        <div className="space-y-2">
                          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest">Validated Correct Answer</label>
                          <input 
                            type="text"
                            value={step.correctAnswer || ''}
                            onChange={(e) => updateStep(step.id, { correctAnswer: e.target.value })}
                            placeholder="Enter expected text response..."
                            className="w-full px-4 py-2.5 text-base bg-white rounded-xl border border-gray-100 font-nunito font-bold focus:ring-2 ring-brand-primary/20 outline-none transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest">Weighting (Points)</label>
                          <div className="flex items-center gap-3">
                             <input 
                                type="number"
                                value={step.points || 0}
                                onChange={(e) => updateStep(step.id, { points: parseInt(e.target.value) || 0 })}
                                className="w-full px-4 py-2.5 text-base bg-white rounded-xl border border-gray-100 font-nunito font-bold focus:ring-2 ring-brand-primary/20 outline-none transition-all"
                              />
                              <span className="text-sm font-bold text-gray-400 uppercase">XP</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {(!questForm.steps || questForm.steps.length === 0) && (
                <div className="py-24 border-2 border-dashed border-gray-100 rounded-3xl flex flex-col items-center justify-center text-center bg-gray-50/30">
                  <div className="bg-white p-5 rounded-2xl text-gray-300 mb-6 shadow-sm">
                    <Sparkles size={40} />
                  </div>
                  <h5 className="text-lg font-black text-gray-400 font-sans m-0">No Curriculum Steps</h5>
                  <p className="text-gray-400 font-nunito font-medium text-sm mt-1">Start by adding learning content or quiz items above.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="px-8 py-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
          <button 
            onClick={() => { setIsEditingModule(null); setShowAddModuleModal(false); }}
            className="px-6 py-3 rounded-xl font-nunito font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all text-sm"
          >
            Discard Changes
          </button>
          <button 
            onClick={saveQuest}
            className="bg-brand-primary px-8 py-3 rounded-xl font-nunito font-black uppercase tracking-widest text-gray-900 shadow-lg shadow-brand-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm"
          >
            {isEditingModule ? 'Update Module' : 'Publish to Curriculum'}
          </button>
        </div>
      </motion.div>
    </div>
  );

  const renderCalendarView = () => {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.toLocaleString('default', { month: 'long' });
    const currentYear = today.getFullYear();
    const todayStr = today.toISOString().split('T')[0];

    return (
    <motion.div 
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden min-h-0"
    >
      <div className="lg:col-span-8 flex flex-col min-h-0">
        <div className="flex items-center gap-3 mb-4 flex-shrink-0">
          <button 
            onClick={() => setView('main')}
            className="p-2 bg-white rounded-xl custom-shadow hover:bg-brand-secondary/20 transition-all text-gray-500"
          >
            <ArrowLeft size={16} />
          </button>
          <h2 className="text-2xl m-0">Task Calendar</h2>
        </div>

        <div className="bg-white rounded-3xl p-6 custom-shadow flex-1 flex flex-col min-h-0 border border-brand-primary/10">
          <div className="flex justify-between items-center mb-6 flex-shrink-0">
            <h3 className="text-xl font-sans font-bold">{currentMonth} {currentYear}</h3>
            <div className="flex gap-1">
               <button className="p-2 bg-brand-secondary rounded-lg hover:bg-brand-primary/10 transition-colors"><ChevronRight className="rotate-180" size={16} /></button>
               <button className="p-2 bg-brand-secondary rounded-lg hover:bg-brand-primary/10 transition-colors"><ChevronRight size={16} /></button>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-7 gap-2 min-h-0">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
              <div key={day} className="text-center text-xs font-black font-nunito text-gray-400 uppercase tracking-widest pb-2">{day}</div>
            ))}
            {[...Array(31)].map((_, i) => {
              const day = i + 1;
              const isToday = day === currentDay;
              const hasTask = todos.some(t => {
                const tDate = new Date(t.date);
                return tDate.getDate() === day && tDate.getMonth() === today.getMonth() && tDate.getFullYear() === today.getFullYear();
              });
              
              return (
                <div 
                  key={i} 
                  className={cn(
                    "rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer relative",
                    isToday ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20 scale-105 z-10" : "bg-gray-50/50 hover:bg-brand-secondary/20 text-gray-600",
                  )}
                >
                  <span className="font-bubblegum text-sm">{day}</span>
                  {hasTask && !isToday && <div className="absolute bottom-1.5 w-1 h-1 bg-brand-primary rounded-full" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 flex flex-col min-h-0 order-first lg:order-last">
        <div className="bg-white rounded-3xl p-6 custom-shadow flex-1 flex flex-col min-h-0 border border-brand-primary/5">
          <div className="flex items-center gap-3 mb-6 flex-shrink-0">
            <div className="bg-brand-primary/10 p-2.5 rounded-xl text-brand-primary">
              <CheckCircle size={18} />
            </div>
            <h3 className="text-xl m-0">Teaching To-Do</h3>
          </div>

          <form 
            onSubmit={handleAddTodo} 
            className="mb-4 flex gap-2 flex-shrink-0"
          >
            <input 
              type="text" 
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="Quick task..."
              className="flex-1 px-4 py-2 bg-gray-50 rounded-xl border-none font-nunito focus:ring-2 ring-brand-primary outline-none text-xs"
            />
            <button 
              type="submit"
              className="p-2 bg-brand-primary text-white rounded-xl custom-shadow hover:bg-brand-primary/90 transition-all flex items-center justify-center shrink-0 w-10 h-10 cursor-pointer"
            >
              <Plus size={18} />
            </button>
          </form>

          <div className="flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar min-h-0">
            <AnimatePresence mode="popLayout" initial={false}>
              {todos.map((todo) => (
                <motion.div 
                  key={todo.id}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={cn(
                    "p-3 rounded-xl flex items-center gap-3 transition-all border",
                    todo.completed ? "bg-brand-secondary border-transparent opacity-60" : "bg-white border-brand-primary/10 shadow-sm"
                  )}
                >
                  <button 
                    onClick={() => handleToggleTodo(todo.id)}
                    className={cn(
                      "w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors",
                      todo.completed ? "bg-brand-primary border-brand-primary" : "border-brand-primary"
                    )}
                  >
                    {todo.completed && <CheckCircle size={12} className="text-white" />}
                  </button>
                  <div className="flex-1">
                    <p className={cn("text-base font-nunito font-bold m-0 leading-tight", todo.completed ? "text-faculty-slate opacity-50 line-through" : "text-faculty-slate")}>{todo.text}</p>
                    <p className="text-xs text-brand-primary font-nunito font-bold">{todo.date === todayStr ? 'Today' : todo.date}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {todos.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                <Sparkles size={32} className="mb-2 opacity-20" />
                <p className="text-sm font-bold">No tasks yet!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};


  const handleStatClick = async (stat: any) => {
    if (stat.target === 'section') {
      setStudentFilter(stat.filter || 'all');
      setView('section');
    } else if (stat.target === 'analytics') {
      setReportFocus(stat.focus || 'general');
      if (view === 'report') return;
      
      setIsGeneratingReport(true);
      setReportError(null);
      setView('report');
      
      try {
        const studentSummary = students.map(s => ({
          name: s.name,
          accuracy: s.accuracy,
          level: s.level,
          completedModulesCount: s.completedModules.length
        }));
        
        const generatedReport = await generateClassReport(studentSummary, stat.focus || 'general');
        setReport(generatedReport);
      } catch (err) {
        setReportError("Failed to generate report. Please try again.");
      } finally {
        setIsGeneratingReport(false);
      }
    } else if (stat.target === 'lessons') {
      setView('lessons');
    } else if (stat.target === 'calendar') {
      setView('calendar');
    }
  };

  const renderMainView = () => (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-7xl mx-auto w-full pb-6"
    >
      {/* Welcome Hero Section with unique background flare */}
      <div className="relative p-6 rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm bg-white">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-faculty-indigo/5 blur-[120px] -mr-64 -mt-64 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-primary/10 blur-[100px] -ml-32 -mb-32 pointer-events-none" />
        
        <div className="relative flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-secondary border border-brand-primary/10 text-[9px] font-black text-gray-400 uppercase tracking-widest">
              <Sparkles size={10} className="text-brand-primary" />
              Automated Insights Active
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight font-sans leading-tight m-0">
              Welcome back, <span className="text-faculty-indigo">{teacher.name.split(' ')[0]}</span>.
            </h1>
            <p className="text-base text-faculty-slate font-medium max-w-lg leading-relaxed opacity-70">
              Your scholars are achieving a <span className="text-slate-900 font-bold">88% completion rate</span> this week.
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Bento Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Users, label: 'Enrolled scholars', value: '124', color: 'amber', growth: '+12%', target: 'section', filter: 'all' },
          { icon: GraduationCap, label: 'Mastery index', value: '76%', color: 'amber', growth: '+2.4%', target: 'analytics', focus: 'mastery' },
          { icon: AlertCircle, label: 'Support queue', value: '12', color: 'amber', growth: 'Critical', target: 'section', filter: 'needs-support' },
          { icon: Sparkles, label: 'Avg Engagement', value: '92%', color: 'amber', growth: '+3.2%', target: 'analytics', focus: 'engagement' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => handleStatClick(stat)}
            className="glass-card p-6 rounded-[1.5rem] group hover:border-brand-primary/20 transition-all cursor-pointer relative overflow-hidden"
          >
             <div className="flex justify-between items-start mb-4">
              <div className={cn(
                "p-3 rounded-xl shadow-sm border border-brand-primary/10",
                "bg-brand-primary/10 text-brand-primary"
              )}>
                <stat.icon size={20} />
              </div>
              <div className={cn(
                 "px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest uppercase border",
                 stat.growth === 'Critical' ? "bg-brand-primary text-white border-brand-primary" : "bg-white text-brand-primary border-brand-primary/20"
              )}>
                {stat.growth}
              </div>
            </div>
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{stat.label}</p>
            <h4 className="text-3xl font-black text-slate-900 font-sans m-0">{stat.value}</h4>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Advanced Telemetry Chart */}
        <div className="lg:col-span-12 glass-card p-8 rounded-[2rem] relative overflow-hidden flex flex-col lg:flex-row gap-8">
          <div className="shrink-0 lg:w-1/3">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Academic Pulse</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.15em] mt-1 italic">Real-time engagement tracking</p>
            
            <div className="flex items-center gap-2 mt-6 bg-brand-secondary p-1 rounded-xl border border-brand-primary/10 w-fit">
               {['Weekly', 'Monthly'].map(period => (
                 <button key={period} className={cn("px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all", period === 'Weekly' ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600")}>
                   {period}
                 </button>
               ))}
            </div>

            <div className="mt-8 space-y-4">
              <div className="bg-brand-primary/5 p-4 rounded-xl border border-brand-primary/10">
                <p className="text-[9px] font-black text-brand-primary uppercase tracking-widest mb-1">Top Performer</p>
                <div className="flex justify-between items-end">
                  <span className="text-lg font-black text-slate-900">Mathematics</span>
                  <span className="text-xs font-bold text-brand-primary">+8.4%</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="h-[200px] lg:h-[250px] flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart data={LESSONS_DATA}>
                <defs>
                   <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stopColor="#E3BE19" />
                     <stop offset="100%" stopColor="#FEF08A" />
                   </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#E3BE19' }}
                  dy={10}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(227, 190, 25, 0.05)', radius: 10 }}
                  contentStyle={{ 
                    borderRadius: '20px', 
                    border: 'none', 
                    boxShadow: '0 10px 30px -5px rgba(0,0,0,0.1)',
                    padding: '15px'
                  }}
                />
                <Bar 
                  dataKey="completed" 
                  fill="url(#barGrad)" 
                  radius={[10, 10, 10, 10]} 
                  barSize={32}
                />
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-12 glass-card p-6 rounded-[2rem] flex items-center justify-between relative overflow-hidden bg-white border border-brand-primary/5">
           <div className="flex items-center gap-6">
              <div className="bg-brand-primary/10 p-3 rounded-xl text-brand-primary border border-brand-primary/20 shrink-0">
                <AlertCircle size={20} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Support Queue</h3>
                <p className="text-[9px] text-brand-primary font-bold uppercase tracking-[0.2em] mt-0.5 flex items-center gap-2">
                  <span className="w-1 h-1 bg-brand-primary rounded-full animate-ping" />
                  {students.filter(s => s.accuracy < 70).length} scholars need intervention
                </p>
              </div>
           </div>
           
           <div className="flex items-center gap-4 overflow-x-auto custom-scrollbar-hidden py-1 px-2">
             {students.slice(0, 5).map((student, i) => (
                <div 
                  key={student.id}
                  onClick={() => { setSelectedStudent(student); setView('student'); }}
                  className="flex items-center gap-3 bg-brand-secondary/40 p-2 pr-4 rounded-xl border border-brand-primary/5 hover:bg-white hover:shadow-lg transition-all cursor-pointer whitespace-nowrap group shrink-0"
                >
                  <div className="text-xl bg-white w-10 h-10 flex items-center justify-center rounded-lg shadow-sm border border-brand-secondary group-hover:scale-105 transition-transform">
                    {student.avatar}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 m-0 leading-none truncate">{student.name.split(' ')[0]}</p>
                    <p className="text-[9px] text-brand-primary font-bold m-0 mt-1 uppercase tracking-tighter">{student.accuracy}% Score</p>
                  </div>
                </div>
             ))}
           </div>
           
           <button 
             onClick={() => { setStudentFilter('needs-support'); setView('section'); }}
             className="px-6 py-3 bg-faculty-slate text-white rounded-xl font-black text-[10px] uppercase tracking-[0.15em] hover:bg-slate-800 transition-all flex items-center gap-2 shrink-0 group"
           >
             Full Queue
             <ArrowRight size={14} className="text-brand-primary group-hover:translate-x-1 transition-transform" />
           </button>
        </div>
      </div>
    </motion.div>
  );


  const renderReportView = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col min-h-0 overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setView('main')}
            className="p-1.5 bg-white rounded-lg custom-shadow hover:bg-brand-secondary/20 transition-all text-gray-500"
          >
            <ArrowLeft size={14} />
          </button>
          <h2 className="text-xl m-0 flex items-center gap-2">
            {reportFocus === 'mastery' ? 'Academic Mastery' : 
             reportFocus === 'engagement' ? 'Engagement Analysis' : 
             'Analytics Summary'}
            <Sparkles size={16} className="text-brand-primary" />
          </h2>
        </div>
        <div className="flex gap-2">
          {['mastery', 'engagement'].map((f) => (
            <button
              key={f}
              onClick={() => {
                setReportFocus(f as any);
                handleStatClick({ target: 'analytics', focus: f });
              }}
              className={cn(
                "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border",
                reportFocus === f ? "bg-brand-primary text-white border-brand-primary shadow-sm" : "bg-white text-gray-400 hover:text-brand-primary border-brand-primary/10"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl custom-shadow p-5 overflow-y-auto custom-scrollbar border border-brand-primary/5">
        {isGeneratingReport ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="mb-4 text-brand-primary"
            >
              <Sparkles size={40} />
            </motion.div>
            <h3 className="text-lg font-sans mb-2">Analyzing Performance...</h3>
            <p className="text-xs font-nunito text-gray-500 max-w-sm">
              Gemini is reviewing scholar progress to build your summary.
            </p>
          </div>
        ) : reportError ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center">
            <div className="bg-brand-primary/10 p-3 rounded-full text-brand-primary mb-3">
              <AlertCircle size={24} />
            </div>
            <h3 className="text-lg font-sans mb-2">Something went wrong</h3>
            <p className="text-xs font-nunito text-gray-500 mb-4">{reportError}</p>
            <button 
              onClick={() => handleStatClick({ target: 'analytics', focus: reportFocus })}
              className="bg-brand-primary text-white px-5 py-2 rounded-lg font-bold font-nunito text-sm"
            >
              Try Again
            </button>
          </div>
        ) : report ? (
          <div className="space-y-6">
            <section>
              <h4 className="text-[10px] font-black text-brand-primary uppercase tracking-widest mb-2">Intelligence Overview</h4>
              <p className="text-gray-700 leading-relaxed font-nunito bg-brand-primary/5 p-4 rounded-xl border border-brand-primary/10 text-sm italic">
                "{report.overallAssessment}"
              </p>
            </section>

            {reportFocus === 'engagement' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <section className="md:col-span-1 bg-brand-primary/10 p-6 rounded-2xl border border-brand-primary/20 flex flex-col items-center justify-center text-center">
                  <h4 className="text-[10px] font-black text-brand-primary uppercase tracking-widest mb-4">Participation Rate</h4>
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-brand-primary/10"
                      />
                      <motion.circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={364.4}
                        initial={{ strokeDashoffset: 364.4 }}
                        animate={{ strokeDashoffset: 364.4 - (364.4 * report.activeStudentPercentage) / 100 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="text-brand-primary"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black text-slate-900">{report.activeStudentPercentage}%</span>
                      <span className="text-[8px] font-black text-gray-400">ACTIVE</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-500 font-nunito mt-4 leading-tight italic">
                    Percentage of scholars actively responding to curriculum modules.
                  </p>
                </section>

                <section className="md:col-span-2 bg-brand-secondary/30 p-6 rounded-2xl border border-brand-primary/10">
                  <h4 className="text-[10px] font-black text-brand-primary uppercase tracking-widest mb-4">Engagement Metrics</h4>
                  <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ReBarChart data={LESSONS_DATA}>
                      <defs>
                         <linearGradient id="reportBarGrad" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="0%" stopColor="#E3BE19" />
                           <stop offset="100%" stopColor="#FEF08A" />
                         </linearGradient>
                      </defs>
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 9, fontWeight: 700, fill: '#E3BE19' }}
                        dy={10}
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(227, 190, 25, 0.05)', radius: 8 }}
                        contentStyle={{ 
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 5px 15px -5px rgba(0,0,0,0.1)',
                          padding: '10px'
                        }}
                      />
                      <Bar 
                        dataKey="completed" 
                        fill="url(#reportBarGrad)" 
                        radius={[8, 8, 8, 8]} 
                        barSize={24}
                      />
                    </ReBarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="bg-brand-primary/5 p-6 rounded-2xl border border-brand-primary/10">
                  <h4 className="text-[10px] font-black text-brand-primary uppercase tracking-widest mb-4">Mastery Profile</h4>
                  <div className="h-[150px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={ACCURACY_DATA}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {ACCURACY_DATA.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                    {ACCURACY_DATA.map((d, i) => (
                      <div key={i}>
                        <div className="text-xs font-black" style={{ color: d.color }}>{d.value}%</div>
                        <div className="text-[7px] uppercase font-bold text-gray-400">{d.name}</div>
                      </div>
                    ))}
                  </div>
                </section>
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-xl border border-brand-primary/10 shadow-sm">
                    <Award className="text-brand-primary mb-2" size={20} />
                    <h5 className="text-sm font-bold text-slate-800 m-0 mb-1">Top Subject</h5>
                    <p className="text-[11px] text-slate-500 m-0">Excelling in Mathematics and Science literacy.</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-brand-primary/10 shadow-sm">
                    <AlertCircle className="text-brand-primary mb-2" size={20} />
                    <h5 className="text-sm font-bold text-slate-800 m-0 mb-1">Focus Area</h5>
                    <p className="text-[11px] text-slate-500 m-0">Reading comprehension needs support in A-1.</p>
                  </div>
                </div>
              </div>
            )}

            <section>
              <h4 className="text-[10px] font-black text-brand-primary uppercase tracking-widest mb-3">Deep Dive</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {report.categoryDeepDive.map((item, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div className="flex justify-between items-start mb-1">
                      <h5 className="text-xs font-bold text-gray-800 m-0">{item.category}</h5>
                      <span className="text-[8px] px-1 py-0.5 rounded font-black uppercase bg-brand-primary/10 text-brand-primary">
                        {item.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 font-nunito leading-tight m-0">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </motion.div>
  );

  const renderSectionView = () => {
    const filteredStudents = students.filter(s => {
      if (studentFilter === 'needs-support') return s.accuracy < 70;
      return true;
    });

    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex-1 flex flex-col min-h-0 overflow-hidden max-w-7xl mx-auto w-full"
      >
        <div className="flex items-center justify-between mb-6 flex-shrink-0">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight font-sans m-0">Student Registry</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Managing {selectedSection.name} • Active Cohort</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                setStudentFirstName('');
                setStudentLastName('');
                setStudentMiddleInitial('');
                setStudentAge('8');
                setStudentSection(selectedSection.name);
                setStudentUsername('');
                setStudentPassword('');
                setStudentAvatar('🦁');
                setShowAddStudentModal(true);
              }}
              className="flex items-center gap-2 px-5 py-3 bg-white rounded-xl border border-brand-primary/10 shadow-sm text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-brand-secondary transition-all cursor-pointer"
            >
               <Plus size={14} className="text-faculty-indigo" /> Add Student
            </button>
            <button className="flex items-center gap-2 px-5 py-3 bg-faculty-slate rounded-xl shadow-lg shadow-slate-900/10 text-[10px] font-black uppercase tracking-widest text-white hover:bg-slate-800 transition-all">
               Export Ledger
            </button>
          </div>
        </div>

        <div className="flex-1 glass-card rounded-[1.5rem] overflow-hidden flex flex-col min-h-0 relative border border-brand-primary/5">
          <div className="absolute top-0 right-0 w-64 h-64 bg-faculty-indigo/5 blur-3xl -mr-32 -mt-32 pointer-events-none" />
          
          <div className="p-5 border-b border-brand-primary/10 flex items-center justify-between gap-6 flex-shrink-0 bg-white">
            <div className="flex items-center gap-2 bg-brand-secondary/30 p-1 rounded-xl border border-brand-primary/5">
              <button 
                onClick={() => setStudentFilter('all')}
                className={cn(
                  "px-4 py-2 rounded-lg font-black text-[9px] transition-all uppercase tracking-widest",
                  studentFilter === 'all' ? "bg-white text-slate-900 shadow-sm" : "text-gray-400 hover:text-brand-primary"
                )}
              >
                All Scholars
              </button>
              <button 
                onClick={() => setStudentFilter('needs-support')}
                className={cn(
                  "px-4 py-2 rounded-lg font-black text-[9px] transition-all uppercase tracking-widest",
                  studentFilter === 'needs-support' ? "bg-faculty-slate text-white shadow-sm" : "text-gray-400 hover:text-faculty-slate"
                )}
              >
                Requires Focus
              </button>
            </div>
            <div className="relative flex-1 max-w-sm group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-faculty-indigo transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Lookup scholar identity..." 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl border border-slate-100 font-nunito font-bold text-[13px] focus:ring-2 ring-faculty-indigo/10 outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-auto custom-scrollbar min-h-0">
            <table className="w-full">
              <thead className="sticky top-0 bg-white/95 backdrop-blur-md z-10">
                <tr className="border-b border-slate-100 text-slate-400 text-[9px] uppercase font-black tracking-[0.2em]">
                  <th className="text-left py-4 px-8">Scholar Profile</th>
                  <th className="text-left py-4 px-8">Performance</th>
                  <th className="text-left py-4 px-8">Mastery</th>
                  <th className="text-right py-4 px-8">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-primary/5">
                {filteredStudents.map((student, i) => (
                  <motion.tr 
                    key={student.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-brand-primary/5 transition-all group"
                  >
                    <td className="py-4 px-8">
                      <div className="flex items-center gap-4">
                        <div className="text-2xl bg-white w-10 h-10 flex items-center justify-center rounded-lg shadow-sm border border-slate-100 group-hover:scale-105 transition-all">{student.avatar}</div>
                        <div>
                          <p className="font-black text-slate-900 m-0 text-sm leading-tight">{student.name}</p>
                          <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mt-0.5">Tier {student.level} Scholar</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-8">
                       <span className="px-2 py-0.5 rounded-lg text-[9px] font-black tracking-widest uppercase bg-brand-primary/10 text-brand-primary border border-brand-primary/10">
                         {student.accuracy}% Score
                       </span>
                    </td>
                    <td className="py-4 px-8 w-1/4">
                        <div className="w-full h-1.5 bg-brand-secondary rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${student.progress}%` }}
                            className="bg-brand-primary h-full rounded-full" 
                          />
                        </div>
                    </td>
                    <td className="py-4 px-8 text-right">
                      <button 
                        onClick={() => { setSelectedStudent(student); setView('student'); }}
                        className="p-3 bg-white border border-brand-primary/10 rounded-lg text-gray-400 hover:text-brand-primary transition-all scale-90 group-hover:scale-100 opacity-60 group-hover:opacity-100"
                      >
                        <ArrowRight size={16} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    );
  };

  const renderStudentDetailView = () => {
    if (!selectedStudent) return null;
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex-1 flex flex-col min-h-0 overflow-hidden max-w-7xl mx-auto w-full pb-4"
      >
        <div className="flex items-center gap-4 mb-6 flex-shrink-0">
          <button 
            onClick={() => setView('section')}
            className="p-2 bg-white rounded-xl shadow-sm border border-brand-primary/10 text-gray-400 hover:text-brand-primary transition-all"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight font-sans m-0">Scholar Profile</h1>
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.15em] mt-0.5 opacity-60">ID Verification: {selectedStudent.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
          {/* Detailed Info Card */}
          <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1">
            <div className="glass-card p-8 rounded-[2rem] flex flex-col items-center relative overflow-hidden bg-white">
              <div className="relative mb-6">
                <div className="text-6xl bg-brand-secondary w-32 h-32 rounded-3xl flex items-center justify-center border border-brand-primary/10 shadow-inner">
                  {selectedStudent.avatar}
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-faculty-slate rounded-xl flex flex-col items-center justify-center border-2 border-white text-white">
                   <span className="text-[10px] font-black">{selectedStudent.level}</span>
                </div>
              </div>
              
              <h3 className="text-2xl font-black text-slate-900 font-sans tracking-tight m-0">{selectedStudent.name}</h3>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Active Cohort</p>
              </div>

              <div className="w-full space-y-4 mt-8 pt-6 border-t border-slate-100">
                {[
                  { label: 'Compliance Index', value: `${selectedStudent.accuracy}%` },
                  { label: 'Mastery Progress', value: `${selectedStudent.progress}%` },
                ].map((stat, i) => (
                  <div key={i} className="flex justify-between items-end font-sans">
                    <span className="text-[9px] text-slate-400 uppercase font-black tracking-widest">{stat.label}</span>
                    <span className="text-xl font-black text-slate-900">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-faculty-slate rounded-[2rem] p-6 text-white shadow-lg flex flex-col">
                <h4 className="text-[9px] font-black uppercase tracking-widest mb-4 text-brand-primary">Endorsements</h4>
                <div className="space-y-3">
                   {[1, 2].map(i => (
                     <div key={i} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                        <div className="w-8 h-8 bg-white/90 rounded-lg flex items-center justify-center text-faculty-slate">
                           <Award size={16} />
                        </div>
                        <p className="text-xs font-black m-0 text-white">Tier {i} Badge</p>
                     </div>
                   ))}
                </div>
            </div>
          </div>

          {/* Performance Deep Dive */}
          <div className="lg:col-span-8 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-1">
            <div className="glass-card p-8 rounded-[2.5rem] bg-white border border-brand-primary/5">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight font-sans m-0">Learning Path</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Module progression breakdown</p>
              
              <div className="mt-8 space-y-6">
                {['m1', 'm2', 'm3'].map((modId, idx) => {
                  const isDone = selectedStudent.completedModules.includes(modId);
                  const isCurrent = idx === selectedStudent.completedModules.length;
                  return (
                    <div key={idx} className="flex items-center gap-6">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center font-black transition-all",
                        isDone ? "bg-brand-primary/10 text-brand-primary border border-brand-primary/20" : isCurrent ? "bg-faculty-indigo text-white shadow-lg" : "bg-brand-secondary text-gray-300"
                      )}>
                        {isDone ? <CheckCircle2 size={24} /> : <span className="text-sm">{idx + 1}</span>}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-end mb-2">
                           <span className="text-sm font-black text-slate-900">Module 0{idx + 1}: Core Concepts</span>
                           <span className="text-[10px] font-mono text-gray-400">{isDone ? '100%' : isCurrent ? '45%' : '0%'}</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-50 rounded-full overflow-hidden border border-brand-primary/5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: isDone ? '100%' : isCurrent ? '45%' : '0%' }}
                            className={cn("h-full rounded-full transition-all", isDone ? "bg-brand-primary" : isCurrent ? "bg-faculty-indigo" : "bg-gray-200")}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-brand-primary/5 p-8 rounded-[2rem] border border-brand-primary/10 flex items-center gap-6">
               <div className="bg-white p-4 rounded-2xl shadow-sm text-brand-primary">
                  <AlertCircle size={28} />
               </div>
               <div className="flex-1">
                  <h4 className="text-lg font-black text-slate-900 tracking-tight font-sans m-0">Intervention Analysis</h4>
                  <p className="text-xs text-gray-500 font-medium leading-relaxed mt-1">
                    Scholar needs support in Module 04. Intervention recommended.
                  </p>
               </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50 font-nunito overflow-hidden">
      {/* Professional Sidebar */}
      <aside className="w-72 bg-faculty-slate flex flex-col border-r border-slate-800 shadow-2xl z-30 relative overflow-hidden">
        {/* Subtle Sidebar Accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-faculty-indigo/10 blur-3xl -mr-32 -mt-32 pointer-events-none" />
        
        <div className="p-8 pb-4 relative">
          <div className="flex items-center gap-4 mb-12">
            <div className="w-14 h-14 bg-faculty-indigo rounded-2xl flex items-center justify-center shadow-lg shadow-faculty-indigo/30 rotate-3">
              <GraduationCap className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white leading-none tracking-tight font-sans">Academia</h1>
              <span className="text-xs font-bold text-faculty-indigo uppercase tracking-[0.2em] opacity-80 mt-1 block">Faculty Hub</span>
            </div>
          </div>

          <div className="space-y-3 flex flex-col">
            <button 
              onClick={() => setView('main')}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-bold text-base group relative",
                view === 'main' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <LayoutDashboard size={22} className={view === 'main' ? "text-faculty-indigo" : "group-hover:text-white"} />
              Overview
              {view === 'main' && <motion.div layoutId="activeNav" className="absolute left-0 w-1 h-6 bg-faculty-indigo rounded-r-full" />}
            </button>
            <button 
              onClick={() => { setView('section'); setSelectedStudent(null); }}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-bold text-base group relative",
                view === 'section' || view === 'student' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Users size={22} className={view === 'section' || view === 'student' ? "text-faculty-indigo" : "group-hover:text-white"} />
              Registry
              {(view === 'section' || view === 'student') && <motion.div layoutId="activeNav" className="absolute left-0 w-1 h-6 bg-faculty-indigo rounded-r-full" />}
            </button>
            <button 
              onClick={() => setView('lessons')}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-bold text-base group relative",
                view === 'lessons' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <BookOpen size={22} className={view === 'lessons' ? "text-faculty-indigo" : "group-hover:text-white"} />
              Curriculum
              {view === 'lessons' && <motion.div layoutId="activeNav" className="absolute left-0 w-1 h-6 bg-faculty-indigo rounded-r-full" />}
            </button>
            <button 
              onClick={() => setView('calendar')}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-bold text-base group relative",
                view === 'calendar' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <CalendarIcon size={22} className={view === 'calendar' ? "text-faculty-indigo" : "group-hover:text-white"} />
              Timeline
              {view === 'calendar' && <motion.div layoutId="activeNav" className="absolute left-0 w-1 h-6 bg-faculty-indigo rounded-r-full" />}
            </button>
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-gray-800">
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl mb-4 border border-white/10">
            <div className="w-9 h-9 rounded-xl bg-brand-primary/10 flex items-center justify-center text-xl border border-brand-primary/20">
              {teacher.avatar || '👩‍🏫'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{teacher.name}</p>
              <p className="text-xs text-gray-500 font-bold uppercase truncate">{teacher.subject || 'Educator'}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-3 bg-brand-primary/10 text-brand-primary rounded-xl font-bold text-sm hover:bg-brand-primary hover:text-gray-900 transition-all border border-brand-primary/20"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden bg-white bg-grid-slate relative">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/5 via-transparent to-brand-primary/5 pointer-events-none" />
        
        {/* Unique Top Header */}
        <header className="bg-white/80 backdrop-blur-md h-16 px-6 md:px-10 border-b border-brand-primary/10 flex items-center justify-between z-20 sticky top-0 flex-shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <h2 className="text-lg font-black text-slate-900 capitalize tracking-tight font-sans m-0">{view.replace('-', ' ')}</h2>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-[0.1em] mt-0.5 opacity-60">Workspace / Dashboard</p>
            </div>
            <div className="hidden md:block w-px h-6 bg-brand-primary/10" />
            <div className="hidden md:flex items-center gap-2 bg-brand-secondary p-1 rounded-xl border border-brand-primary/10">
              {SECTIONS.map(section => (
                <button
                  key={section.id}
                  onClick={() => setSelectedSection(section)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all",
                    selectedSection.id === section.id 
                      ? "bg-white text-slate-900 shadow-sm" 
                      : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  {section.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="bg-white/50 backdrop-blur px-3 py-1.5 rounded-xl border border-brand-primary/10 shadow-sm flex items-center gap-2.5 group hover:border-brand-primary/30 transition-all cursor-help">
               <div className="relative">
                 <span className="absolute inset-0 bg-brand-primary rounded-full animate-ping opacity-25" />
                 <span className="relative block w-1.5 h-1.5 bg-brand-primary rounded-full border border-white" />
               </div>
               <span className="text-[9px] font-black text-gray-600 uppercase tracking-tight">{selectedSection.studentCount} Scholars Live</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
          <AnimatePresence mode="wait">
            {view === 'main' && renderMainView()}
            {view === 'section' && renderSectionView()}
            {view === 'student' && renderStudentDetailView()}
            {view === 'lessons' && renderLessonManagementView()}
            {view === 'calendar' && renderCalendarView()}
            {view === 'report' && renderReportView()}
          </AnimatePresence>
        </div>
      </main>
      <AnimatePresence>
        {(showAddModuleModal || !!isEditingModule) && renderQuestModal()}
        {showAddStudentModal && renderAddStudentModal()}
      </AnimatePresence>
    </div>
  );
};


