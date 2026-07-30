export interface FeatureFlagsState {
  experimentalSkills: boolean;
  betaTools: boolean;
  voiceSupport: boolean;
  visionSupport: boolean;
  automationEngine: boolean;
  skillMarketplace: boolean;
  offlineAiMode: boolean;
  futureModules: boolean;
}

export class FeatureFlags {
  private static instance: FeatureFlags;
  private state: FeatureFlagsState = {
    experimentalSkills: true,
    betaTools: true,
    voiceSupport: false,
    visionSupport: true,
    automationEngine: true,
    skillMarketplace: true,
    offlineAiMode: false,
    futureModules: false,
  };

  private constructor() {
    this.loadState();
  }

  public static getInstance(): FeatureFlags {
    if (!FeatureFlags.instance) {
      FeatureFlags.instance = new FeatureFlags();
    }
    return FeatureFlags.instance;
  }

  private loadState() {
    const saved = localStorage.getItem('demagh_darsh_feature_flags');
    if (saved) {
      try {
        this.state = { ...this.state, ...JSON.parse(saved) };
      } catch (e) {
        console.error('Failed to load feature flags', e);
      }
    }
  }

  public getFlags(): FeatureFlagsState {
    return { ...this.state };
  }

  public isEnabled(flag: keyof FeatureFlagsState): boolean {
    return !!this.state[flag];
  }

  public setFlag(flag: keyof FeatureFlagsState, enabled: boolean): void {
    this.state[flag] = enabled;
    localStorage.setItem('demagh_darsh_feature_flags', JSON.stringify(this.state));
  }
}

export const featureFlags = FeatureFlags.getInstance();
