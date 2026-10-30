import type { PageDefinition, ConversionStrategy, ConversionGoal } from '@sitespec/architecture-blueprint';
import type { BusinessProfile } from '@sitespec/business-discovery';

export class ConversionStrategist {
  public planConversion(pages: PageDefinition[], profile: BusinessProfile): ConversionStrategy {
    const contactPage = pages.find(p => p.archetype === 'contact') || pages[0];
    const primaryCta = profile.offerings?.primaryCallToAction || {
      label: 'Schedule Consultation',
      actionType: 'consultation_booking',
      destinationHint: '/contact'
    };

    const primaryGoal: ConversionGoal = {
      id: 'goal_primary',
      name: primaryCta.label,
      priority: 'primary',
      actionType: primaryCta.actionType,
      targetPageId: contactPage.id,
      description: `Primary conversion endpoint for ${profile.overview.name}`
    };

    const secondaryGoals: ConversionGoal[] = [];
    if (profile.goals?.secondaryGoals && profile.goals.secondaryGoals.length > 0) {
      profile.goals.secondaryGoals.forEach((goalStr: string, idx: number) => {
        secondaryGoals.push({
          id: `goal_sec_${idx + 1}`,
          name: goalStr,
          priority: 'secondary',
          actionType: 'contact_form',
          targetPageId: contactPage.id,
          description: `Secondary conversion action (${goalStr})`
        });
      });
    }

    return {
      primaryGoal,
      secondaryGoals,
      leadCaptureFormIntent: {
        fieldsRequired: ['name', 'email', 'phone', 'message'],
        purpose: profile.goals?.leadCapturePreferences?.join(', ') || 'General consultation request'
      }
    };
  }
}
