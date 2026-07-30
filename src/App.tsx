import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { MobileNav } from './components/layout/MobileNav';
import { QuickCaptureModal } from './components/quick-capture/QuickCaptureModal';
import { UnifiedCommandCenter } from './components/search/UnifiedCommandCenter';
import { GlobalCopilot } from './components/agent/GlobalCopilot';
import { AuthWrapper } from './components/layout/AuthWrapper';

// Views & Native Modules
import { DashboardView } from './components/dashboard/DashboardView';
import { TodayView } from './components/views/TodayView';
import { TasksView } from './components/views/TasksView';
import { ProjectsView } from './components/views/ProjectsView';
import { GoalsView } from './components/views/GoalsView';
import { PlannerView } from './components/views/PlannerView';
import { RewardsView } from './components/views/RewardsView';
import { FocusView } from './components/views/FocusView';
import { AchievementsView } from './components/views/AchievementsView';
import { SecondBrainWorkspace } from './components/brain/SecondBrainWorkspace';
import { PrivacyDashboardView } from './components/personalization/PrivacyDashboardView';
import { SettingsView } from './components/settings/SettingsView';
import { ComingSoonView } from './components/views/ComingSoonView';
import { WorkspaceView } from './components/workspace/WorkspaceView';

import { SubjectsSection } from './components/student/SubjectsSection';
import { AssignmentsSection } from './components/student/AssignmentsSection';
import { ExamsSection } from './components/student/ExamsSection';
import { StudyPlansSection } from './components/student/StudyPlansSection';
import { RevisionSection } from './components/student/RevisionSection';

const MainLayoutContent: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();
  const { t } = useLanguage();

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'today':
        return <TodayView />;
      case 'tasks':
        return <TasksView />;
      case 'projects':
        return <ProjectsView />;
      case 'goals':
        return <GoalsView />;
      case 'planner':
        return <PlannerView />;
      case 'rewards':
        return <RewardsView />;
      case 'focus':
        return <FocusView />;
      case 'brain':
      case 'knowledge':
      case 'agent':
        return <SecondBrainWorkspace />;
      case 'subjects':
      case 'student':
        return (
          <div className="pb-20 md:pb-10 animate-fadeIn">
            <SubjectsSection onStartFocusSession={() => setActiveTab('focus')} />
          </div>
        );
      case 'assignments':
        return (
          <div className="pb-20 md:pb-10 animate-fadeIn">
            <AssignmentsSection />
          </div>
        );
      case 'exams':
        return (
          <div className="pb-20 md:pb-10 animate-fadeIn">
            <ExamsSection
              onStartFocusSession={() => setActiveTab('focus')}
              onCreateStudyPlanForExam={() => setActiveTab('study_plans')}
            />
          </div>
        );
      case 'study_plans':
        return (
          <div className="pb-20 md:pb-10 animate-fadeIn">
            <StudyPlansSection />
          </div>
        );
      case 'revision':
        return (
          <div className="pb-20 md:pb-10 animate-fadeIn">
            <RevisionSection />
          </div>
        );
      case 'personalization':
        return <PrivacyDashboardView />;
      case 'workspace':
        return <WorkspaceView />;
      case 'achievements':
        return <AchievementsView />;
      case 'settings':
        return <SettingsView />;
      case 'inbox':
        return <ComingSoonView moduleName={t.nav.inbox} />;
      case 'analytics':
        return <ComingSoonView moduleName={t.nav.analytics} />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <TopBar />
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Quick Capture Dialog */}
      <QuickCaptureModal />

      {/* Unified Command Center */}
      <UnifiedCommandCenter />

      {/* Global AI Copilot Floating Panel */}
      <GlobalCopilot />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppProvider>
            <AuthWrapper>
              <MainLayoutContent />
            </AuthWrapper>
          </AppProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
