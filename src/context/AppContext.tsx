import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppMode,
  UserProfile,
  UserSettings,
  Task,
  Project,
  Goal,
  Subject,
  Topic,
  Assignment,
  Exam,
  StudyPlan,
  StudyPlanItem,
  UserStats,
  FocusSession,
  Achievement,
  UserReward,
} from '../types';
import { storageService } from '../services/storage';

interface AppContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  studentSubTab: 'dashboard' | 'subjects' | 'assignments' | 'exams' | 'study_plans' | 'revision';
  setStudentSubTab: (subTab: 'dashboard' | 'subjects' | 'assignments' | 'exams' | 'study_plans' | 'revision') => void;
  activeMode: AppMode;
  setActiveMode: (mode: AppMode) => void;
  toggleMode: () => void;
  
  profile: UserProfile;
  settings: UserSettings;
  stats: UserStats;
  tasks: Task[];
  projects: Project[];
  goals: Goal[];
  subjects: Subject[];
  topics: Topic[];
  assignments: Assignment[];
  exams: Exam[];
  studyPlans: StudyPlan[];
  studyPlanItems: StudyPlanItem[];
  focusSessions: FocusSession[];
  achievements: Achievement[];
  rewards: UserReward[];

  isQuickCaptureOpen: boolean;
  openQuickCapture: () => void;
  closeQuickCapture: () => void;
  toggleQuickCapture: () => void;

  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;

  isCopilotOpen: boolean;
  openCopilot: () => void;
  closeCopilot: () => void;
  toggleCopilot: () => void;

  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (open: boolean) => void;

  refreshData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [studentSubTab, setStudentSubTab] = useState<'dashboard' | 'subjects' | 'assignments' | 'exams' | 'study_plans' | 'revision'>('dashboard');
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // State loaded from storageService
  const [profile, setProfile] = useState<UserProfile>(() => storageService.getProfile());
  const [settings, setSettings] = useState<UserSettings>(() => storageService.getSettings());
  const [stats, setStats] = useState<UserStats>(() => storageService.getStats());
  const [tasks, setTasks] = useState<Task[]>(() => storageService.getTasks());
  const [projects, setProjects] = useState<Project[]>(() => storageService.getProjects());
  const [goals, setGoals] = useState<Goal[]>(() => storageService.getGoals());
  const [subjects, setSubjects] = useState<Subject[]>(() => storageService.getSubjects());
  const [topics, setTopics] = useState<Topic[]>(() => storageService.getTopics());
  const [assignments, setAssignments] = useState<Assignment[]>(() => storageService.getAssignments());
  const [exams, setExams] = useState<Exam[]>(() => storageService.getExams());
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>(() => storageService.getStudyPlans());
  const [studyPlanItems, setStudyPlanItems] = useState<StudyPlanItem[]>(() => storageService.getStudyPlanItems());
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>(() => storageService.getFocusSessions());
  const [achievements, setAchievements] = useState<Achievement[]>(() => storageService.getAchievements());
  const [rewards, setRewards] = useState<UserReward[]>(() => storageService.getRewards());

  const refreshData = useCallback(() => {
    setProfile(storageService.getProfile());
    setSettings(storageService.getSettings());
    setStats(storageService.getStats());
    setTasks(storageService.getTasks());
    setProjects(storageService.getProjects());
    setGoals(storageService.getGoals());
    setSubjects(storageService.getSubjects());
    setTopics(storageService.getTopics());
    setAssignments(storageService.getAssignments());
    setExams(storageService.getExams());
    setStudyPlans(storageService.getStudyPlans());
    setStudyPlanItems(storageService.getStudyPlanItems());
    setFocusSessions(storageService.getFocusSessions());
    setAchievements(storageService.getAchievements());
    setRewards(storageService.getRewards());
  }, []);

  useEffect(() => {
    // Run Daily Reset check on initial load
    storageService.checkDailyReset();
    refreshData();

    // Subscribe to local storage service changes
    const unsubscribe = storageService.subscribe(() => {
      refreshData();
    });
    return () => unsubscribe();
  }, [refreshData]);

  // Keyboard shortcut listener for Ctrl+K, Ctrl+F, or Ctrl+J / Ctrl+Shift+A for Copilot
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setIsCopilotOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const setActiveMode = (mode: AppMode) => {
    storageService.updateSettings({ activeMode: mode });
    setSettings((prev) => ({ ...prev, activeMode: mode }));
  };

  const toggleMode = () => {
    const newMode: AppMode = settings.activeMode === 'personal' ? 'student' : 'personal';
    setActiveMode(newMode);
  };

  const openQuickCapture = () => setIsQuickCaptureOpen(true);
  const closeQuickCapture = () => setIsQuickCaptureOpen(false);
  const toggleQuickCapture = () => setIsQuickCaptureOpen((prev) => !prev);

  const openSearch = () => setIsSearchOpen(true);
  const closeSearch = () => setIsSearchOpen(false);
  const toggleSearch = () => setIsSearchOpen((prev) => !prev);

  const openCopilot = () => setIsCopilotOpen(true);
  const closeCopilot = () => setIsCopilotOpen(false);
  const toggleCopilot = () => setIsCopilotOpen((prev) => !prev);

  const value = {
    activeTab,
    setActiveTab,
    studentSubTab,
    setStudentSubTab,
    activeMode: settings.activeMode,
    setActiveMode,
    toggleMode,

    profile,
    settings,
    stats,
    tasks,
    projects,
    goals,
    subjects,
    topics,
    assignments,
    exams,
    studyPlans,
    studyPlanItems,
    focusSessions,
    achievements,
    rewards,

    isQuickCaptureOpen,
    openQuickCapture,
    closeQuickCapture,
    toggleQuickCapture,

    isSearchOpen,
    openSearch,
    closeSearch,
    toggleSearch,

    isCopilotOpen,
    openCopilot,
    closeCopilot,
    toggleCopilot,

    isMobileSidebarOpen,
    setIsMobileSidebarOpen,

    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
