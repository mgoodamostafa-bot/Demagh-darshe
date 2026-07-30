import { Exam, Topic, StudyPlan, StudyPlanItem, Assignment, Task, ExamReadiness } from '../types';

/**
 * Calculates days remaining to an exam or date.
 * Uses local date comparison.
 */
export function calculateDaysRemaining(dateStr: string): { days: number; textAr: string; textEn: string } {
  if (!dateStr) return { days: 0, textAr: 'غير حدد', textEn: 'Not set' };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const targetDate = new Date(dateStr);
  targetDate.setHours(0, 0, 0, 0);

  const diffMs = targetDate.getTime() - today.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (days < 0) {
    return { days, textAr: 'تم الانتهاء', textEn: 'Completed' };
  } else if (days === 0) {
    return { days, textAr: 'اليوم! ⚡', textEn: 'Today! ⚡' };
  } else if (days === 1) {
    return { days, textAr: 'غداً ⏳', textEn: 'Tomorrow ⏳' };
  } else if (days <= 10) {
    return { days, textAr: `متبقي ${days} أيام`, textEn: `${days} days left` };
  } else {
    return { days, textAr: `متبقي ${days} يوماً`, textEn: `${days} days left` };
  }
}

/**
 * Exam Readiness Engine Calculation
 * Weights:
 * - Topic Mastery: 40%
 * - Study Plan Completion: 25%
 * - Revision Progress: 20%
 * - Assignment Completion: 15%
 */
export function calculateExamReadiness(
  exam: Exam,
  allTopics: Topic[],
  allStudyPlans: StudyPlan[],
  allStudyPlanItems: StudyPlanItem[],
  allAssignments: Assignment[],
  allTasks: Task[]
): ExamReadiness {
  const daysInfo = calculateDaysRemaining(exam.examDate);

  // 1. Topic Mastery (40%)
  const examTopicIds = exam.topicIds || [];
  const examTopics = allTopics.filter((t) => examTopicIds.includes(t.id));

  let topicMasteryScore = 0;
  if (examTopics.length > 0) {
    const totalMastery = examTopics.reduce((acc, t) => {
      if (t.status === 'mastered') return acc + 100;
      if (t.status === 'reviewed') return acc + 75;
      if (t.status === 'learning') return acc + 40;
      return acc + (t.masteryPercentage || 0);
    }, 0);
    topicMasteryScore = Math.round(totalMastery / examTopics.length);
  }

  // 2. Study Plan Completion (25%)
  const linkedPlan = allStudyPlans.find((sp) => sp.examId === exam.id || sp.id === exam.studyPlanId);
  let studyPlanScore = 0;

  if (linkedPlan) {
    const items = allStudyPlanItems.filter((item) => item.studyPlanId === linkedPlan.id);
    if (items.length > 0) {
      const completedItems = items.filter((i) => i.completed).length;
      studyPlanScore = Math.round((completedItems / items.length) * 100);
    } else {
      studyPlanScore = linkedPlan.status === 'completed' ? 100 : 50;
    }
  } else {
    // Fallback based on tasks linked to exam
    const examTasks = allTasks.filter((t) => t.examId === exam.id && t.status !== 'archived');
    if (examTasks.length > 0) {
      const done = examTasks.filter((t) => t.status === 'completed').length;
      studyPlanScore = Math.round((done / examTasks.length) * 100);
    } else {
      studyPlanScore = 0;
    }
  }

  // 3. Revision Progress (20%)
  let revisionScore = 0;
  if (examTopics.length > 0) {
    const totalRevCount = examTopics.reduce((acc, t) => {
      const revs = t.revisionCount || (t.status === 'mastered' ? 2 : t.status === 'reviewed' ? 1 : 0);
      return acc + Math.min(revs, 3);
    }, 0);
    revisionScore = Math.round((totalRevCount / (examTopics.length * 3)) * 100);
  }

  // 4. Assignment Completion (15%)
  const subjectAssignments = allAssignments.filter(
    (a) => a.subjectId === exam.subjectId && a.status !== 'cancelled'
  );
  let assignmentScore = 0;
  if (subjectAssignments.length > 0) {
    const completedAssignments = subjectAssignments.filter(
      (a) => a.status === 'submitted' || a.status === 'completed' || (a as any).status === 'graded'
    ).length;
    assignmentScore = Math.round((completedAssignments / subjectAssignments.length) * 100);
  } else {
    assignmentScore = 100; // If no assignments required, don't penalize
  }

  // Total Weighted Calculation
  const readinessScore = Math.min(
    100,
    Math.round(
      topicMasteryScore * 0.4 +
        studyPlanScore * 0.25 +
        revisionScore * 0.2 +
        assignmentScore * 0.15
    )
  );

  return {
    readinessScore,
    topicMasteryScore,
    studyPlanScore,
    revisionScore,
    assignmentScore,
    daysRemaining: daysInfo.days,
    daysRemainingText: daysInfo.textAr,
  };
}
