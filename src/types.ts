export type UserRole = 'student' | 'teacher' | null;

export type LocationId = 'forest' | 'cave' | 'sky' | 'ocean' | 'desert' | 'volcano';

export interface Location {
  id: LocationId;
  name: string;
  description: string;
  color: string;
  accent: string;
  bgClass: string;
  icon: string;
  pattern: string;
  gradient: string;
  gradingPeriod: 1 | 2 | 3 | 4;
}

export interface QuestStep {
  id: string;
  type: 'info' | 'question';
  content: string;
  options?: string[];
  correctAnswer?: string;
  points?: number;
}

export interface Module {
  id: string;
  locationId: LocationId;
  gradingPeriod: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  category: 'Reading' | 'Numeracy' | 'Science' | 'Communication';
  isLocked: boolean;
  isCompleted: boolean;
  content: string;
  steps: QuestStep[];
}

export interface Achievement {
  id: string;
  title: string;
  icon: string;
  isUnlocked: boolean;
  points?: number;
}

export interface Student {
  id: string;
  name: string;
  username?: string;
  password?: string;
  age?: number;
  section?: string;
  avatar: string;
  level: number;
  progress: number;
  points: number;
  currentLocationId: LocationId;
  completedModules: string[];
  lastActive: string;
  accuracy: number;
}

export interface Teacher {
  id: string;
  name: string;
  username: string;
  password?: string;
  subject?: string;
  schoolName?: string;
  avatar?: string;
}

export interface ClassMetric {
  name: string;
  value: number;
  color: string;
}
