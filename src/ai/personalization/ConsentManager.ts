/**
 * Personal Intelligence Layer - Consent Manager
 * Demagh Darsh Personalization System
 */

import { PrivacyConsentSettings } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';

export class ConsentManager {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getConsent(): PrivacyConsentSettings {
    return this.storage.getConsentSettings();
  }

  public enablePersonalization(): PrivacyConsentSettings {
    return this.storage.saveConsentSettings({ isPersonalizationEnabled: true, isLearningPaused: false });
  }

  public disablePersonalization(): PrivacyConsentSettings {
    return this.storage.saveConsentSettings({ isPersonalizationEnabled: false });
  }

  public pauseLearning(): PrivacyConsentSettings {
    return this.storage.saveConsentSettings({ isLearningPaused: true });
  }

  public resumeLearning(): PrivacyConsentSettings {
    return this.storage.saveConsentSettings({ isLearningPaused: false });
  }

  public updateConsent(settings: Partial<PrivacyConsentSettings>): PrivacyConsentSettings {
    return this.storage.saveConsentSettings(settings);
  }

  public isLearningAllowed(): boolean {
    const consent = this.getConsent();
    return consent.isPersonalizationEnabled && !consent.isLearningPaused;
  }

  public forgetEverything(): void {
    this.storage.wipeAllData();
  }

  public exportProfileData(): string {
    return this.storage.exportProfileJSON();
  }

  public importProfileData(jsonString: string): boolean {
    return this.storage.importProfileJSON(jsonString);
  }
}
