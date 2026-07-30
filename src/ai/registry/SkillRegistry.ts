import { ISkill } from '../shared/types';
import { StudySkill } from '../skills/StudySkill';
import { PlanningSkill } from '../skills/PlanningSkill';
import { TaskSkill } from '../skills/TaskSkill';

export class SkillRegistry {
  private static instance: SkillRegistry;
  private skills = new Map<string, ISkill>();

  private constructor() {
    this.initializeDefaultSkills();
  }

  private initializeDefaultSkills() {
    // Core Skills auto-registered here
    this.registerSkill(new StudySkill());
    this.registerSkill(new PlanningSkill());
    this.registerSkill(new TaskSkill());
  }

  public static getInstance(): SkillRegistry {
    if (!SkillRegistry.instance) {
      SkillRegistry.instance = new SkillRegistry();
    }
    return SkillRegistry.instance;
  }

  public registerSkill(skill: ISkill): void {
    if (this.skills.has(skill.id)) {
      console.warn(`[SkillRegistry] Overwriting skill with ID: ${skill.id}`);
    }
    this.skills.set(skill.id, skill);
  }

  public unregisterSkill(id: string): boolean {
    return this.skills.delete(id);
  }

  public getSkill(id: string): ISkill | undefined {
    return this.skills.get(id);
  }

  public getAllSkills(): ISkill[] {
    return Array.from(this.skills.values());
  }

  public findSkillsForIntent(intent: string): ISkill[] {
    return this.getAllSkills().filter((skill) =>
      skill.supportedIntents.some((i) => i.toLowerCase() === intent.toLowerCase() || i === '*')
    );
  }

  public findSkillsByCategory(category: string): ISkill[] {
    return this.getAllSkills().filter(
      (skill) => skill.metadata?.category.toLowerCase() === category.toLowerCase()
    );
  }

  public getSkillsMap(): Map<string, ISkill> {
    return new Map(this.skills);
  }
}

export const skillRegistry = SkillRegistry.getInstance();
