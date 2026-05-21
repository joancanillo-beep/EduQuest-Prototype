/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { RoleSelection } from './components/RoleSelection';
import { StudentRegistration } from './components/StudentRegistration';
import { StudentLogin } from './components/StudentLogin';
import { TeacherRegistration } from './components/TeacherRegistration';
import { TeacherLogin } from './components/TeacherLogin';
import { AvatarSelection } from './components/AvatarSelection';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { UserRole, Student, Teacher } from './types';
import { MOCK_STUDENTS, MOCK_TEACHERS } from './constants';

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [role, setRole] = useState<UserRole>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSelectingAvatar, setIsSelectingAvatar] = useState(false);
  const [registrationData, setRegistrationData] = useState<any>(null);
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem('eduquest_students');
      return saved ? JSON.parse(saved) : MOCK_STUDENTS;
    } catch (e) {
      return MOCK_STUDENTS;
    }
  });
  const [currentUser, setCurrentUser] = useState<Student | null>(null);
  const [currentTeacher, setCurrentTeacher] = useState<Teacher | null>(null);

  const handleAddStudent = (newStudent: Student) => {
    setStudents(prev => {
      const updated = [newStudent, ...prev];
      try {
        localStorage.setItem('eduquest_students', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setIsLoggingIn(true);
  };

  const handleLoginComplete = (user: Student | Teacher) => {
    if (role === 'student') {
      setCurrentUser(user as Student);
    } else {
      setCurrentTeacher(user as Teacher);
    }
    setIsLoggingIn(false);
  };

  const handleTeacherRegistrationComplete = (data: any) => {
    const newTeacher: Teacher = {
      id: `t-${Date.now()}`,
      name: data.name,
      username: data.username,
      password: data.password,
      subject: data.subject,
      schoolName: data.schoolName,
      avatar: '👩‍🏫'
    };
    setCurrentTeacher(newTeacher);
    setIsRegistering(false);
  };

  const handleGoToRegister = () => {
    setIsLoggingIn(false);
    setIsRegistering(true);
  };

  const handleRegistrationComplete = (data: any) => {
    setRegistrationData(data);
    setIsRegistering(false);
    setIsSelectingAvatar(true);
  };

  const handleAvatarSelect = (avatar: { icon: string; name: string }) => {
    const newStudent: Student = {
      id: `s-${Date.now()}`,
      name: registrationData?.name || avatar.name,
      username: registrationData?.username,
      password: registrationData?.password,
      age: registrationData?.age ? parseInt(registrationData.age) : undefined,
      section: registrationData?.section,
      avatar: avatar.icon,
      level: 1,
      progress: 0,
      points: 0,
      currentLocationId: 'forest',
      completedModules: [],
      lastActive: new Date().toISOString().split('T')[0],
      accuracy: 100
    };
    setCurrentUser(newStudent);
    setIsSelectingAvatar(false);
  };

  const handleLogout = () => {
    setRole(null);
    setIsRegistering(false);
    setIsLoggingIn(false);
    setIsSelectingAvatar(false);
    setRegistrationData(null);
    setCurrentUser(null);
    setCurrentTeacher(null);
    setShowLanding(true);
  };

  if (showLanding) {
    return <LandingPage onProceed={() => setShowLanding(false)} />;
  }

  if (!role) {
    return <RoleSelection onSelect={handleRoleSelect} />;
  }

  if (role === 'student') {
    if (isLoggingIn) {
      return (
        <StudentLogin 
          onLogin={handleLoginComplete} 
          students={students}
        />
      );
    }
    if (currentUser) {
      return <StudentDashboard onLogout={handleLogout} student={currentUser} />;
    }
  }

  if (role === 'teacher') {
    if (isLoggingIn) {
      return (
        <TeacherLogin 
          onLogin={handleLoginComplete} 
          onGoToRegister={handleGoToRegister} 
        />
      );
    }
    if (isRegistering) {
      return (
        <TeacherRegistration 
          onBack={() => { setIsRegistering(false); setIsLoggingIn(true); }} 
          onRegister={handleTeacherRegistrationComplete} 
        />
      );
    }
    if (currentTeacher) {
      return (
        <TeacherDashboard 
          onLogout={handleLogout} 
          teacher={currentTeacher} 
          students={students}
          onAddStudent={handleAddStudent}
        />
      );
    }
  }

  return null;
}
