import { Module, Achievement, Student, Location, Teacher } from './types';

export const ADVENTURE_LOCATIONS: Location[] = [
  {
    id: 'forest',
    name: 'The Sunny Forest',
    description: 'A magical woodland where letters grow on trees!',
    color: 'bg-emerald-500',
    accent: 'bg-emerald-600',
    bgClass: 'bg-emerald-50',
    icon: '🌳',
    pattern: '🌿',
    gradient: 'from-emerald-50 to-green-100',
    gradingPeriod: 1
  },
  {
    id: 'cave',
    name: 'The Crystal Caves',
    description: 'Glowing tunnels filled with numerical crystals!',
    color: 'bg-indigo-500',
    accent: 'bg-indigo-600',
    bgClass: 'bg-indigo-950',
    icon: '💎',
    pattern: '✨',
    gradient: 'from-indigo-900 via-slate-900 to-indigo-950',
    gradingPeriod: 1
  },
  {
    id: 'sky',
    name: 'The Sky Kingdom',
    description: 'Floating islands in the clouds for advanced learners!',
    color: 'bg-sky-400',
    accent: 'bg-sky-500',
    bgClass: 'bg-sky-50',
    icon: '☁️',
    pattern: '🌤️',
    gradient: 'from-sky-100 via-white to-blue-50',
    gradingPeriod: 2
  },
  {
    id: 'ocean',
    name: 'Ocean Depths',
    description: 'Deep sea treasures and underwater math!',
    color: 'bg-blue-700',
    accent: 'bg-blue-800',
    bgClass: 'bg-blue-900',
    icon: '🐙',
    pattern: '🫧',
    gradient: 'from-blue-900 to-indigo-950',
    gradingPeriod: 2
  },
  {
    id: 'desert',
    name: 'Sandy Dunes',
    description: 'Hot sands and mysterious pyramids!',
    color: 'bg-amber-500',
    accent: 'bg-amber-600',
    bgClass: 'bg-amber-50',
    icon: '🏜️',
    pattern: '☀️',
    gradient: 'from-amber-50 to-orange-100',
    gradingPeriod: 3
  },
  {
    id: 'volcano',
    name: 'Magma Peak',
    description: 'Feel the heat of science!',
    color: 'bg-red-500',
    accent: 'bg-red-600',
    bgClass: 'bg-red-950',
    icon: '🌋',
    pattern: '🔥',
    gradient: 'from-red-900 to-orange-950',
    gradingPeriod: 4
  }
];

export const INITIAL_MODULES: Module[] = [
  // Location 1: Forest
  {
    id: 'm1',
    locationId: 'forest',
    gradingPeriod: 1,
    category: 'Reading',
    title: 'Phonics Fun: A & B',
    description: 'Help your companion learn the sounds of letters A and B!',
    isLocked: false,
    isCompleted: false,
    content: 'The letter A makes an "ah" sound like Apple. The letter B makes a "buh" sound like Bear.',
    steps: [
      {
        id: 's1-1',
        type: 'info',
        content: 'Welcome explorer! Let\'s learn about letters. The letter A makes an "ah" sound, like in Apple 🍎.'
      },
      {
        id: 's1-2',
        type: 'question',
        content: 'What sound does the letter A make?',
        options: ['Ah', 'Buh', 'Duh'],
        correctAnswer: 'Ah'
      },
      {
        id: 's1-3',
        type: 'info',
        content: 'Correct! Now, the letter B makes a "buh" sound, like in Bear 🐻.'
      },
      {
        id: 's1-4',
        type: 'question',
        content: 'Which animal starts with the "buh" sound?',
        options: ['Apple', 'Bear', 'Cat'],
        correctAnswer: 'Bear'
      }
    ]
  },
  {
    id: 'm2',
    locationId: 'forest',
    gradingPeriod: 1,
    category: 'Numeracy',
    title: 'Counting 1 to 5',
    description: 'Count the treats for your animal friend.',
    isLocked: true,
    isCompleted: false,
    content: 'Counting helps us share treats fairly! Let\'s count 1, 2, 3, 4, 5.',
    steps: [
      {
        id: 's2-1',
        type: 'info',
        content: 'Look at these juicy berries! 🍓🍓🍓. Let\'s count them: One, Two, Three!'
      },
      {
        id: 's2-2',
        type: 'question',
        content: 'How many berries did we count?',
        options: ['1', '2', '3', '4'],
        correctAnswer: '3'
      }
    ]
  },
  {
    id: 'm3',
    locationId: 'cave',
    gradingPeriod: 1,
    category: 'Science',
    title: 'Glowing Rocks',
    description: 'Discover how some crystals light up the path!',
    isLocked: true,
    isCompleted: false,
    content: 'Phosphorescence makes rocks glow in the dark!',
    steps: [
      {
        id: 's3-1',
        type: 'info',
        content: 'In the deep cave, some rocks glow like magic! This is called Science.'
      },
      {
        id: 's3-2',
        type: 'question',
        content: 'What makes the rocks glow?',
        options: ['Phosphorescence', 'Paint', 'Flashlights'],
        correctAnswer: 'Phosphorescence'
      }
    ]
  },
  {
    id: 'm4',
    locationId: 'cave',
    gradingPeriod: 1,
    category: 'Reading',
    title: 'Stone Stories',
    description: 'Read the ancient symbols on the cave walls.',
    isLocked: true,
    isCompleted: false,
    content: 'Symbols tell stories from long ago.',
    steps: [
      {
        id: 's4-1',
        type: 'info',
        content: 'Ancient explorers left symbols here. A heart ❤️ usually means friendship!'
      },
      {
        id: 's4-2',
        type: 'question',
        content: 'What does the heart symbol mean?',
        options: ['Friendship', 'Danger', 'Food'],
        correctAnswer: 'Friendship'
      }
    ]
  },
  {
    id: 'm5',
    locationId: 'sky',
    gradingPeriod: 2,
    category: 'Communication',
    title: 'Cloud Signals',
    description: 'Use clouds to send messages to distant islands.',
    isLocked: true,
    isCompleted: false,
    content: 'Waving is a great way to say hello from far away!',
    steps: [
      {
        id: 's5-1',
        type: 'info',
        content: 'To talk to friends on other islands, we use signals. A big wave hello! 👋'
      },
      {
        id: 's5-2',
        type: 'question',
        content: 'What is a good way to say hello from far away?',
        options: ['Wave your arms', 'Whisper', 'Close your eyes'],
        correctAnswer: 'Wave your arms'
      }
    ]
  },
  {
    id: 'm5-ocean',
    locationId: 'ocean',
    gradingPeriod: 2,
    category: 'Numeracy',
    title: 'Bubble Counting',
    description: 'Count the bubbles floating in the deep blue sea.',
    isLocked: true,
    isCompleted: false,
    content: 'Counting underwater is different!',
    steps: [
      {
        id: 's5-o1',
        type: 'info',
        content: 'Deep underwater, fish make bubbles! 🫧'
      }
    ]
  },
  {
    id: 'm6',
    locationId: 'desert',
    gradingPeriod: 3,
    category: 'Science',
    title: 'Sun & Shadows',
    description: 'Learn how the sun moves across the sky.',
    isLocked: true,
    isCompleted: false,
    content: 'The sun helps us know what time it is!',
    steps: [
      {
        id: 's6-1',
        type: 'info',
        content: 'In the desert, the sun is very bright! It makes long shadows.'
      }
    ]
  },
  {
    id: 'm7',
    locationId: 'volcano',
    gradingPeriod: 4,
    category: 'Numeracy',
    title: 'Lava Math',
    description: 'Count the lava bubbles before they pop!',
    isLocked: true,
    isCompleted: false,
    content: 'Counting bubbles is a blast!',
    steps: [
      {
        id: 's7-1',
        type: 'info',
        content: 'Look at the bubbles! 1, 2, 3, 4, 5, 6, 7...'
      }
    ]
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'a1', title: 'Forest Guide', icon: '🌳', isUnlocked: true, points: 50 },
  { id: 'a2', title: 'Cave Explorer', icon: '🔦', isUnlocked: false, points: 100 },
  { id: 'a3', title: 'Sky Sovereign', icon: '👑', isUnlocked: false, points: 250 },
  { id: 'a4', title: 'Speed Reader', icon: '⚡', isUnlocked: false, points: 75 },
  { id: 'a5', title: 'Math Genius', icon: '🧮', isUnlocked: false, points: 150 },
  { id: 'a6', title: 'Problem Solver', icon: '⚔️', isUnlocked: false, points: 200 },
  { id: 'a7', title: 'Star Student', icon: '🎓', isUnlocked: false, points: 500 },
  { id: 'a8', title: 'Kind Heart', icon: '❤️', isUnlocked: false, points: 50 },
  { id: 'a9', title: 'Deep Diver', icon: '🤿', isUnlocked: false, points: 150 },
  { id: 'a10', title: 'Cloud Walker', icon: '👟', isUnlocked: false, points: 200 },
  { id: 'a11', title: 'Crystal King', icon: '💎', isUnlocked: false, points: 300 },
];

export const MOCK_STUDENTS: Student[] = [
  {
    id: 's1',
    name: 'Leo the Lion',
    username: 'leo123',
    password: 'password',
    avatar: '🦁',
    level: 5,
    progress: 75,
    points: 1250,
    currentLocationId: 'forest',
    completedModules: ['m1'],
    lastActive: '2024-05-01',
    accuracy: 85
  },
  {
    id: 's2',
    name: 'Penny the Penguin',
    username: 'penny',
    password: 'password',
    avatar: '🐧',
    level: 3,
    progress: 40,
    points: 850,
    currentLocationId: 'forest',
    completedModules: ['m1'],
    lastActive: '2024-05-02',
    accuracy: 92
  },
];

export const MOCK_TEACHERS: Teacher[] = [
  {
    id: 't1',
    name: 'Ms. Appleberry',
    username: 'teacher1',
    password: 'password',
    subject: 'All Subjects',
    schoolName: 'Sunshine Elementary',
    avatar: '👩‍🏫'
  },
  {
    id: 't2',
    name: 'Mr. Bookworm',
    username: 'books',
    password: 'password',
    subject: 'Literature',
    schoolName: 'Wisdom Academy',
    avatar: '👨‍🏫'
  }
];
