import { Language } from '../types';

export interface Translations {
  appName: string;
  appTagline: string;
  personalMode: string;
  studentMode: string;
  switchMode: string;
  nav: {
    dashboard: string;
    today: string;
    inbox: string;
    tasks: string;
    projects: string;
    goals: string;
    planner: string;
    focus: string;
    studentMode: string;
    subjects: string;
    assignments: string;
    exams: string;
    studyPlans: string;
    revision: string;
    analytics: string;
    achievements: string;
    knowledge: string;
    agent: string;
    personalization: string;
    rewards: string;
    settings: string;
    workspace: string;
    more: string;
  };
  dashboard: {
    greetingMorning: string;
    greetingAfternoon: string;
    greetingEvening: string;
    subheading: string;
    todayFocus: string;
    todayPriorities: string;
    quickCapture: string;
    quickCapturePlaceholder: string;
    dailyGoalProgress: string;
    focusTimeToday: string;
    currentStreak: string;
    streakDays: string;
    xpLevel: string;
    productivityScore: string;
    upcomingDeadlines: string;
    noUpcomingDeadlines: string;
    emptyTasksTitle: string;
    emptyTasksDesc: string;
    emptyFocusTitle: string;
    emptyFocusDesc: string;
    addTaskBtn: string;
    startFocusBtn: string;
    viewAll: string;
  };
  quickCapture: {
    title: string;
    placeholder: string;
    categoryTask: string;
    categoryIdea: string;
    categoryNote: string;
    categoryStudy: string;
    priorityLabel: string;
    dueDateLabel: string;
    projectLabel: string;
    subjectLabel: string;
    saveBtn: string;
    cancelBtn: string;
    shortcutHint: string;
  };
  settings: {
    title: string;
    appearance: string;
    themeLabel: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    languageLabel: string;
    langArabic: string;
    langEnglish: string;
    modeLabel: string;
    resetTimeLabel: string;
    carryOverLabel: string;
    carryOverDesc: string;
    gamificationLabel: string;
    gamificationDesc: string;
    profileInfo: string;
    saveSuccess: string;
  };
  common: {
    comingSoon: string;
    comingSoonDesc: string;
    loading: string;
    error: string;
    retry: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    completed: string;
    inProgress: string;
    low: string;
    medium: string;
    high: string;
    urgent: string;
    minutesShort: string;
    hoursShort: string;
    xpShort: string;
  };
}

export const translations: Record<Language, Translations> = {
  ar: {
    appName: 'دماغ درش',
    appTagline: 'نظام التشغيل للتركيز والإنتاجية الشخصية',
    personalMode: 'الوضع الشخصي',
    studentMode: 'وضع الطالب 🎓',
    switchMode: 'تغيير الوضع',
    nav: {
      dashboard: 'الرئيسية',
      today: 'اليوم',
      inbox: 'البريد الوارد',
      tasks: 'المهام',
      projects: 'المشاريع',
      goals: 'الأهداف',
      planner: 'المخطط اليومي',
      focus: 'محرك التركيز',
      studentMode: 'وضع الطالب',
      subjects: 'المواد الدراسية',
      assignments: 'التكاليف والواجبات',
      exams: 'الامتحانات',
      studyPlans: 'خطط المذاكرة',
      revision: 'المراجعة التكرارية',
      knowledge: 'محرك المعرفة والتعلم',
      agent: 'المساعد الذكي (AI Agent)',
      personalization: 'الذكاء الشخصي والخصوصية',
      analytics: 'الإحصائيات',
      achievements: 'الإنجازات والـ XP',
      rewards: 'المكافآت',
      settings: 'الإعدادات',
      workspace: 'المنصة المتكاملة',
      more: 'المزيد',
    },
    dashboard: {
      greetingMorning: 'صباح الخير',
      greetingAfternoon: 'مساء الخير',
      greetingEvening: 'مساء الخير',
      subheading: 'جاهز لتنظيم يومك وتحقيق أهدافك اليوم؟',
      todayFocus: 'تركيز اليوم الرئيسي',
      todayPriorities: 'أولويات اليوم',
      quickCapture: 'الالتقاط السريع',
      quickCapturePlaceholder: 'اكتب فكرة أو مهمة سريعة... (Ctrl + K)',
      dailyGoalProgress: 'معدل إنجاز اليوم',
      focusTimeToday: 'وقت التركيز اليوم',
      currentStreak: 'سلسلة الاستمرارية',
      streakDays: 'أيام متتالية',
      xpLevel: 'المستوى والخبرة',
      productivityScore: 'مؤشر الإنتاجية',
      upcomingDeadlines: 'المواعيد النهائية القادمة',
      noUpcomingDeadlines: 'لا توجد مواعيد نهائية قريبة.',
      emptyTasksTitle: 'لا توجد مهام مضافة ليوم اليوم',
      emptyTasksDesc: 'ابدأ يومك بصفاء ذهني. أضف أول مهمة لتبدأ الإنجاز!',
      emptyFocusTitle: 'لم تبدأ أي جلسة تركيز اليوم',
      emptyFocusDesc: 'استخدم محرك التركيز لإنجاز مهامك بدون تشتت.',
      addTaskBtn: 'إضافة مهمة جديدة',
      startFocusBtn: 'بدء جلسة تركيز',
      viewAll: 'عرض الكل',
    },
    quickCapture: {
      title: 'الالتقاط السريع (Quick Capture)',
      placeholder: 'اكتب ما يدور في ذهنك...',
      categoryTask: 'مهمة',
      categoryIdea: 'فكرة',
      categoryNote: 'ملاحظة',
      categoryStudy: 'مذاكرة',
      priorityLabel: 'الأولوية',
      dueDateLabel: 'تاريخ الاستحقاق',
      projectLabel: 'المشروع',
      subjectLabel: 'المادة الدراسية',
      saveBtn: 'حفظ الملاحظة',
      cancelBtn: 'إلغاء',
      shortcutHint: 'اضغط Ctrl + K في أي وقت للفتح السريع',
    },
    settings: {
      title: 'إعدادات النظام',
      appearance: 'المظهر والواجهة',
      themeLabel: 'النسق (Theme)',
      themeLight: 'فاتح',
      themeDark: 'داكن',
      themeSystem: 'حسب النظام',
      languageLabel: 'اللغة (Language)',
      langArabic: 'العربية (RTL)',
      langEnglish: 'English (LTR)',
      modeLabel: 'الوضع الافتراضي',
      resetTimeLabel: 'وقت التصفير اليومي (Daily Reset)',
      carryOverLabel: 'ترحيل المهام غير المكتملة تلقائياً',
      carryOverDesc: 'ينقل المهام غير المكتملة إلى اليوم التالي بدون حذفها.',
      gamificationLabel: 'تفعيل نظام التحفيز والنقاط (Gamification)',
      gamificationDesc: 'كسب نقاط XP وشارات استمرارية عند إنجاز المهام وجلسات التركيز.',
      profileInfo: 'الملف الشخصي',
      saveSuccess: 'تم حفظ الإعدادات بنجاح.',
    },
    common: {
      comingSoon: 'قريباً في المرحلة القادمة',
      comingSoonDesc: 'يتم حالياً تطوير هذه الميزة ضمن خطة مراحل دماغ درش.',
      loading: 'جاري التحميل...',
      error: 'حدث خطأ غير متوقع',
      retry: 'إعادة المحاولة',
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      edit: 'تعديل',
      completed: 'مكتمل',
      inProgress: 'قيد التنفيذ',
      low: 'منخفضة',
      medium: 'متوسطة',
      high: 'عالية',
      urgent: 'عاجلة 🔥',
      minutesShort: 'دقيقة',
      hoursShort: 'ساعة',
      xpShort: 'XP',
    },
  },
  en: {
    appName: 'Demagh Darsh',
    appTagline: 'Personal Productivity & Focus OS',
    personalMode: 'Personal Mode',
    studentMode: 'Student Mode 🎓',
    switchMode: 'Switch Mode',
    nav: {
      dashboard: 'Dashboard',
      today: 'Today',
      inbox: 'Inbox',
      tasks: 'Tasks',
      projects: 'Projects',
      goals: 'Goals',
      planner: 'Daily Planner',
      focus: 'Focus Engine',
      studentMode: 'Student Mode',
      subjects: 'Subjects',
      assignments: 'Assignments',
      exams: 'Exams',
      studyPlans: 'Study Plans',
      revision: 'Smart Revision',
      knowledge: 'Knowledge Engine',
      agent: 'AI Agent',
      personalization: 'Personal Intelligence',
      analytics: 'Analytics',
      achievements: 'Achievements & XP',
      rewards: 'Rewards',
      settings: 'Settings',
      workspace: 'Unified Workspace',
      more: 'More',
    },
    dashboard: {
      greetingMorning: 'Good Morning',
      greetingAfternoon: 'Good Afternoon',
      greetingEvening: 'Good Evening',
      subheading: 'Ready to organize your mind and achieve your goals today?',
      todayFocus: "Today's Core Focus",
      todayPriorities: "Today's Priorities",
      quickCapture: 'Quick Capture',
      quickCapturePlaceholder: 'Capture a thought or task... (Ctrl + K)',
      dailyGoalProgress: 'Daily Completion Rate',
      focusTimeToday: 'Focus Time Today',
      currentStreak: 'Current Streak',
      streakDays: 'consecutive days',
      xpLevel: 'Level & XP',
      productivityScore: 'Productivity Score',
      upcomingDeadlines: 'Upcoming Deadlines',
      noUpcomingDeadlines: 'No deadlines approaching soon.',
      emptyTasksTitle: 'No tasks scheduled for today',
      emptyTasksDesc: 'Start your day with a clear mind. Add your first task to get started!',
      emptyFocusTitle: 'No focus sessions started today',
      emptyFocusDesc: 'Use the Focus Engine to tackle your priorities without distraction.',
      addTaskBtn: 'Add New Task',
      startFocusBtn: 'Start Focus Session',
      viewAll: 'View All',
    },
    quickCapture: {
      title: 'Quick Capture',
      placeholder: "What's on your mind?",
      categoryTask: 'Task',
      categoryIdea: 'Idea',
      categoryNote: 'Note',
      categoryStudy: 'Study Topic',
      priorityLabel: 'Priority',
      dueDateLabel: 'Due Date',
      projectLabel: 'Project',
      subjectLabel: 'Subject',
      saveBtn: 'Save Entry',
      cancelBtn: 'Cancel',
      shortcutHint: 'Press Ctrl + K anytime for Quick Capture',
    },
    settings: {
      title: 'System Settings',
      appearance: 'Appearance & UI',
      themeLabel: 'Theme',
      themeLight: 'Light',
      themeDark: 'Dark',
      themeSystem: 'System Default',
      languageLabel: 'Language',
      langArabic: 'العربية (RTL)',
      langEnglish: 'English (LTR)',
      modeLabel: 'Default Primary Mode',
      resetTimeLabel: 'Daily Reset Time',
      carryOverLabel: 'Auto Carry Over Unfinished Tasks',
      carryOverDesc: 'Moves incomplete tasks to the next day instead of deleting them.',
      gamificationLabel: 'Enable Gamification & XP System',
      gamificationDesc: 'Earn XP and streak badges for completing tasks and focus sessions.',
      profileInfo: 'User Profile',
      saveSuccess: 'Settings saved successfully.',
    },
    common: {
      comingSoon: 'Coming Soon in Next Phase',
      comingSoonDesc: 'This module is actively being built as part of the Demagh Darsh roadmap.',
      loading: 'Loading...',
      error: 'An unexpected error occurred',
      retry: 'Retry',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      completed: 'Completed',
      inProgress: 'In Progress',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      urgent: 'Urgent 🔥',
      minutesShort: 'min',
      hoursShort: 'hrs',
      xpShort: 'XP',
    },
  },
};
