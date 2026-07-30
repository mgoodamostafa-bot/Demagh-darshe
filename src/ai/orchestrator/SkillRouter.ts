import { ISkill, SkillContext } from '../shared/types';
import { skillRegistry } from '../registry/SkillRegistry';
import { intentDetector } from '../reasoning/IntentDetector';

export class SkillRouter {
  private static instance: SkillRouter;

  private constructor() {}

  public static getInstance(): SkillRouter {
    if (!SkillRouter.instance) {
      SkillRouter.instance = new SkillRouter();
    }
    return SkillRouter.instance;
  }

  public routeRequest(context: SkillContext): { intent: string; selectedSkills: ISkill[] } {
    const detected = intentDetector.detectIntent(context.userPrompt, context.appData.currentScreen);
    const availableSkills = skillRegistry.getSkillsMap();

    const selectedSkills: ISkill[] = [];
    for (const id of detected.recommendedSkillIds) {
      const s = availableSkills.get(id);
      if (s) {
        selectedSkills.push(s);
      }
    }

    // Fallback if no skill matched
    if (selectedSkills.length === 0) {
      const studySkill = availableSkills.get('study_skill');
      if (studySkill) selectedSkills.push(studySkill);
    }

    return {
      intent: detected.intent,
      selectedSkills,
    };
  }
}

export const skillRouter = SkillRouter.getInstance();
