import { BusinessProfile, ConfidenceReport, GapRecord } from '../types/business-profile.js';

export class ConfidenceEvaluator {
  evaluate(profile: BusinessProfile): ConfidenceReport {
    const sectionScores: Record<string, number> = {};
    const missingInformation: GapRecord[] = [];

    // 1. Overview evaluation
    let overviewScore = 100;
    if (!profile.overview?.name || profile.overview.name.trim().length === 0) {
      overviewScore -= 40;
      missingInformation.push({
        id: 'gap-overview-name',
        section: 'overview',
        field: 'overview.name',
        importance: 'critical',
        impactDescription: 'Business name is required'
      });
    }
    if (!profile.overview?.summary || profile.overview.summary.trim().length === 0) {
      overviewScore -= 30;
      missingInformation.push({
        id: 'gap-overview-summary',
        section: 'overview',
        field: 'overview.summary',
        importance: 'critical',
        impactDescription: 'Summary is required to anchor discovery'
      });
    }
    if (!profile.overview?.industry || profile.overview.industry.trim().length === 0) {
      overviewScore -= 30;
      missingInformation.push({
        id: 'gap-overview-industry',
        section: 'overview',
        field: 'overview.industry',
        importance: 'recommended',
        impactDescription: 'Industry classification helps benchmark audience'
      });
    }
    sectionScores['overview'] = Math.max(0, overviewScore);

    // 2. Audience evaluation
    let audienceScore = 100;
    if (!profile.audience?.primaryPersona?.name) {
      audienceScore -= 50;
      missingInformation.push({
        id: 'gap-audience-persona',
        section: 'audience',
        field: 'audience.primaryPersona',
        importance: 'critical',
        impactDescription: 'Primary target audience must be identified'
      });
    }
    if (!profile.audience?.geographicFocus || profile.audience.geographicFocus.length === 0) {
      audienceScore -= 20;
      missingInformation.push({
        id: 'gap-audience-geo',
        section: 'audience',
        field: 'audience.geographicFocus',
        importance: 'recommended',
        impactDescription: 'Geographic market focus not defined'
      });
    }
    sectionScores['audience'] = Math.max(0, audienceScore);

    // 3. Offerings evaluation
    let offeringsScore = 100;
    const servicesCount = profile.offerings?.services?.length || 0;
    const productsCount = profile.offerings?.products?.length || 0;
    if (servicesCount === 0 && productsCount === 0) {
      offeringsScore = 0;
      missingInformation.push({
        id: 'gap-offerings-items',
        section: 'offerings',
        field: 'offerings',
        importance: 'critical',
        impactDescription: 'Business must have at least one service or product offering'
      });
    }
    if (!profile.offerings?.primaryCallToAction) {
      offeringsScore -= 25;
      missingInformation.push({
        id: 'gap-offerings-cta',
        section: 'offerings',
        field: 'offerings.primaryCallToAction',
        importance: 'recommended',
        impactDescription: 'Primary call to action facilitates conversion'
      });
    }
    sectionScores['offerings'] = Math.max(0, offeringsScore);

    // 4. Goals evaluation
    let goalsScore = 100;
    if (!profile.goals?.primaryGoal || profile.goals.primaryGoal.trim().length === 0) {
      goalsScore -= 50;
      missingInformation.push({
        id: 'gap-goals-primary',
        section: 'goals',
        field: 'goals.primaryGoal',
        importance: 'critical',
        impactDescription: 'Primary website goal missing'
      });
    }
    sectionScores['goals'] = Math.max(0, goalsScore);

    // Default remaining sections to 90 if populated
    sectionScores['locations'] = profile.locations?.serviceArea ? 95 : 70;
    sectionScores['positioning'] = profile.positioning?.uniqueValueProposition ? 95 : 60;
    sectionScores['contentPriorities'] = profile.contentPriorities?.messagingPillars?.length ? 95 : 65;
    sectionScores['trustSignals'] = profile.trustSignals?.certifications?.length ? 95 : 70;

    const scores = Object.values(sectionScores);
    // Weight critical missing fields heavily in overall score
    const criticalGapsCount = missingInformation.filter((g) => g.importance === 'critical').length;
    let overallScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    if (criticalGapsCount > 0) {
      overallScore = Math.min(overallScore, Math.max(0, 100 - criticalGapsCount * 25));
    }

    return {
      overallScore,
      sectionScores,
      assumptions: profile.confidenceReport?.assumptions || [],
      missingInformation
    };
  }
}
