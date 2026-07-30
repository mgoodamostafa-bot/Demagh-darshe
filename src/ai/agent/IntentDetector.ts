/**
 * IntentDetector - Autonomous Intent Classification & Entity Extraction
 */

import { AgentIntent, AgentIntentType } from './types';
import { AgentLogger } from './AgentLogger';

export class IntentDetector {
  private logger = AgentLogger.getInstance();

  public detectIntent(rawQuery: string): AgentIntent {
    const query = rawQuery.toLowerCase().trim();
    let primaryIntent: AgentIntentType = 'plan_study';
    const secondaryIntents: AgentIntentType[] = [];
    let confidence = 85;

    const extractedEntities: AgentIntent['extractedEntities'] = {
      rawQuery,
    };

    // Extract numbers (e.g. "5 days", "30 days")
    const daysMatch = query.match(/(\d+)\s*(days|day|أيام|يوم)/);
    if (daysMatch) {
      extractedEntities.daysRemaining = parseInt(daysMatch[1], 10);
      extractedEntities.targetDays = parseInt(daysMatch[1], 10);
    }

    // Pattern Matching Logic
    if (
      query.includes('exam') ||
      query.includes('test') ||
      query.includes('امتحان') ||
      query.includes('اختبار')
    ) {
      primaryIntent = 'create_exam_plan';
      confidence = 95;

      // Extract Exam Name
      const examNameMatch = query.match(/(?:exam|test|امتحان|اختبار)\s*(?:in|is|for|في|عن)?\s*([a-zA-Z0-9\sأ-ي]+)/i);
      if (examNameMatch && examNameMatch[1]) {
        extractedEntities.examName = examNameMatch[1].trim();
      } else {
        extractedEntities.examName = 'Upcoming Examination';
      }

      secondaryIntents.push('generate_quiz', 'generate_flashcards', 'schedule_week');
    } else if (
      query.includes('behind') ||
      query.includes('overdue') ||
      query.includes('reschedule') ||
      query.includes('متأخر') ||
      query.includes('إعادة جدولة')
    ) {
      primaryIntent = 'reschedule_today';
      confidence = 92;
      secondaryIntents.push('analyze_productivity', 'create_tasks');
    } else if (
      query.includes('finish') ||
      query.includes('project') ||
      query.includes('build') ||
      query.includes('مشروع') ||
      query.includes('بناء') ||
      query.includes('إنشاء')
    ) {
      primaryIntent = 'break_project';
      confidence = 90;

      // Extract project title
      const projectMatch = query.match(/(?:finish|build|project|مشروع|بناء)\s*([a-zA-Z0-9\sأ-ي]+?)(?:\s*in|\s*خلال|\s*$)/i);
      if (projectMatch && projectMatch[1]) {
        extractedEntities.projectTitle = projectMatch[1].trim();
      } else {
        extractedEntities.projectTitle = 'New Enterprise Project';
      }

      secondaryIntents.push('create_tasks', 'generate_roadmap');
    } else if (
      query.includes('study plan') ||
      query.includes('study') ||
      query.includes('مذاكرة') ||
      query.includes('خطة')
    ) {
      primaryIntent = 'plan_study';
      confidence = 92;
      secondaryIntents.push('schedule_week', 'create_tasks');
    } else if (
      query.includes('quiz') ||
      query.includes('test me') ||
      query.includes('كويز') ||
      query.includes('اختبرني')
    ) {
      primaryIntent = 'generate_quiz';
      confidence = 94;
      secondaryIntents.push('generate_flashcards');
    } else if (
      query.includes('flashcard') ||
      query.includes('cards') ||
      query.includes('بطاقات')
    ) {
      primaryIntent = 'generate_flashcards';
      confidence = 94;
    } else if (
      query.includes('roadmap') ||
      query.includes('path') ||
      query.includes('خريطة') ||
      query.includes('مسار')
    ) {
      primaryIntent = 'generate_roadmap';
      confidence = 91;
    } else if (
      query.includes('productivity') ||
      query.includes('analyze') ||
      query.includes('تحليل') ||
      query.includes('إنتاجية')
    ) {
      primaryIntent = 'analyze_productivity';
      confidence = 88;
    } else if (
      query.includes('explain') ||
      query.includes('understand') ||
      query.includes('اشرح') ||
      query.includes('فهم')
    ) {
      primaryIntent = 'explain_topic';
      confidence = 92;
      secondaryIntents.push('search_resources');
    } else if (
      query.includes('task') ||
      query.includes('todo') ||
      query.includes('مهمة') ||
      query.includes('مهام')
    ) {
      primaryIntent = 'create_tasks';
      confidence = 90;
    } else {
      primaryIntent = 'custom_command';
      confidence = 80;
    }

    const explanation = `Detected intent '${primaryIntent}' with ${confidence}% confidence based on query keywords and context.`;

    const result: AgentIntent = {
      primaryIntent,
      secondaryIntents,
      confidence,
      extractedEntities,
      explanation,
    };

    this.logger.info('IntentDetector', `Classified Intent: ${primaryIntent}`, result);
    return result;
  }
}
