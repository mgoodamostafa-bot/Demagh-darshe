import { BaseSkill } from './BaseSkill';
import { SkillContext, SkillResult } from '../shared/types';

export class StudySkill extends BaseSkill {
  id = 'study_skill';
  name = 'Study & Academic Mastery Skill';
  description = 'Aids students with course materials, revision schedules, exam preparation, and conceptual mastery.';
  supportedIntents = ['study_planning', 'academic_exam_help', 'subject_explanation'];
  requiredContext = ['subjects', 'exams', 'assignments'];
  priority = 10;

  async execute(context: SkillContext): Promise<SkillResult> {
    const subjectsCount = context.appData.subjects?.length || 0;
    const examsCount = context.appData.exams?.length || 0;

    const prompt = `استجابة أكاديمية عالية المستوى لمطلب المذاكرة التالي: "${context.userPrompt}".\nبيانات المواد المتاحة: ${subjectsCount} مادة، والامتحانات القادمة: ${examsCount} امتحان.`;
    const output = await this.callAI(prompt, context);

    return {
      success: true,
      skillId: this.id,
      output,
    };
  }
}
