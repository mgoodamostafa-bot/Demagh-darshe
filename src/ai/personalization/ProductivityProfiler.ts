/**
 * Personal Intelligence Layer - Productivity Profiler
 * Demagh Darsh Personalization System
 */

import { ProductivityProfile, ProductivityArchetype } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';
import { Task, Project, Goal } from '../../types';

export class ProductivityProfiler {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getProfile(): ProductivityProfile {
    return this.storage.getProductivityProfile();
  }

  /**
   * Calculates user archetype profile from activity metrics
   */
  public generateProfile(data: { tasks?: Task[]; projects?: Project[]; goals?: Goal[] }): ProductivityProfile {
    const { tasks = [], projects = [], goals = [] } = data;
    const current = this.getProfile();
    const scores: Record<ProductivityArchetype, number> = { ...current.archetypeScores };

    // Task & Project weightings
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const scheduledTasks = tasks.filter((t) => t.dueDate).length;

    // Executor score: High completion ratio
    if (totalTasks > 0) {
      scores.executor = Math.round((completedTasks / totalTasks) * 60) + 20;
    }

    // Planner score: High scheduled tasks ratio & goals active
    if (totalTasks > 0) {
      scores.planner = Math.round((scheduledTasks / totalTasks) * 50) + goals.length * 10;
    }

    // Student / Developer / Researcher detection from tags & titles
    tasks.forEach((t) => {
      const text = `${t.title} ${t.description || ''} ${t.tags?.join(' ') || ''}`.toLowerCase();
      if (text.includes('code') || text.includes('api') || text.includes('bug') || text.includes('git') || text.includes('react')) {
        scores.developer += 5;
      }
      if (text.includes('exam') || text.includes('study') || text.includes('lecture') || text.includes('subject') || text.includes('quiz')) {
        scores.student += 5;
      }
      if (text.includes('research') || text.includes('read') || text.includes('summary') || text.includes('paper')) {
        scores.researcher += 5;
      }
      if (text.includes('design') || text.includes('ui') || text.includes('figma') || text.includes('layout')) {
        scores.designer += 5;
      }
      if (text.includes('idea') || text.includes('draft') || text.includes('write') || text.includes('creative')) {
        scores.creative += 5;
      }
    });

    // Determine primary & secondary
    let primary: ProductivityArchetype = 'balanced';
    let secondary: ProductivityArchetype | undefined;
    let maxScore = -1;
    let secondScore = -1;

    (Object.keys(scores) as ProductivityArchetype[]).forEach((arch) => {
      const score = scores[arch];
      if (score > maxScore) {
        secondScore = maxScore;
        secondary = primary;
        maxScore = score;
        primary = arch;
      } else if (score > secondScore) {
        secondScore = score;
        secondary = arch;
      }
    });

    const traitsMap: Record<ProductivityArchetype, string[]> = {
      planner: ['Methodical Scheduling', 'Goal-Oriented', 'Structured Timelines'],
      executor: ['Rapid Task Closure', 'High Energy Execution', 'Action-First Focus'],
      creative: ['Idea Generator', 'Flexible Workflows', 'Visual Thinker'],
      researcher: ['Deep Analytical Mindset', 'Thorough Investigator', 'Detail-Oriented'],
      balanced: ['Versatile Adaptive Style', 'Harmonious Workflow', 'Balanced Focus'],
      student: ['Exam & Course Centric', 'Structured Study Sessions', 'Active Recall Learner'],
      developer: ['Systematic Problem Solver', 'Code & Architecture Driven', 'Technical Focus'],
      designer: ['User Experience Focus', 'Aesthetic Detail Precision', 'Visual Builder'],
    };

    const strengthsMap: Record<ProductivityArchetype, string[]> = {
      planner: ['Consistently maps milestones in advance', 'Keeps project backlogs organized'],
      executor: ['Excellent at plowing through daily task lists', 'Maintains momentum under deadline pressure'],
      creative: ['Sparks innovative solutions and fresh approaches', 'Thrives in unstructured discovery phases'],
      researcher: ['Uncovers root causes and underlying principles', 'Ensures high quality and thoroughness'],
      balanced: ['Adapts easily between execution, planning, and review', 'Sustains long-term productivity without burnout'],
      student: ['Consistently tracks upcoming exams and study plans', 'Leverages active revision techniques'],
      developer: ['Breakdowns complex specs into logical modular tasks', 'High efficiency in problem solving'],
      designer: ['Translates complex requirements into intuitive experiences', 'High eye for visual polish'],
    };

    const newProfile: ProductivityProfile = {
      primaryArchetype: primary,
      secondaryArchetype: secondary,
      archetypeScores: scores,
      traits: traitsMap[primary] || traitsMap.balanced,
      strengths: strengthsMap[primary] || strengthsMap.balanced,
      suggestedOptimizations: [
        `Leverage your ${primary} archetype during peak morning focus hours.`,
        `Pair high-intensity tasks with scheduled 5-minute recovery intervals.`,
      ],
      lastUpdated: new Date().toISOString(),
    };

    this.storage.saveProductivityProfile(newProfile);
    return newProfile;
  }
}
