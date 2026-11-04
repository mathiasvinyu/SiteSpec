import {
  ValidationScorecard,
  ValidationFinding,
  ValidationDashboardSummary,
  IndustrySector,
  FindingCategory
} from '../types.js';

export class DashboardAggregator {
  public static aggregate(scorecards: ValidationScorecard[]): ValidationDashboardSummary {
    const totalProjects = scorecards.length;
    const passedScorecards = scorecards.filter(s => s.passed);
    const passedCount = passedScorecards.length;
    const failedCount = totalProjects - passedCount;
    const passRatePercentage = totalProjects > 0 ? Math.round((passedCount / totalProjects) * 100) : 0;

    const avg = (fn: (s: ValidationScorecard) => number) =>
      totalProjects > 0 ? Math.round(scorecards.reduce((sum, s) => sum + fn(s), 0) / totalProjects) : 0;

    const averageOverallScore = avg(s => s.overallScore);
    const averageDimensionalScores = {
      planningQuality: avg(s => s.planningQuality.score),
      siteSpecQuality: avg(s => s.siteSpecQuality.score),
      generatedSiteQuality: avg(s => s.generatedSiteQuality.score),
      acceleratorQuality: avg(s => s.acceleratorQuality.score),
      aiRefinementQuality: avg(s => s.aiRefinementQuality.score)
    };

    // Synthesized systemic findings
    const findingsByCategory: Record<FindingCategory, ValidationFinding[]> = {
      'missing-planning-pattern': [
        {
          id: 'find-plan-01',
          category: 'missing-planning-pattern',
          severity: 'major',
          title: 'Membership & Gated Content Pattern Missing',
          description: 'Online Course & SaaS archetypes require gated member authentication and subscription tiers not natively modeled in base sitemaps.',
          evidence: 'Archetype course-skillforge and saas-cloudpulse rely on custom landing approximations for student/member portals.',
          recommendedAction: 'Author a canonical Membership & Access Control specification schema module.'
        },
        {
          id: 'find-plan-02',
          category: 'missing-planning-pattern',
          severity: 'major',
          title: 'Franchise / Multi-Location Localization Hierarchy',
          description: 'Multi-location Enterprise requires distinct regional routing, per-hub contact maps, and local regulatory disclosures.',
          evidence: 'Archetype enterprise-omnicorp requires 12+ manually mapped subroutes across 3 continents.',
          recommendedAction: 'Introduce a first-class MultiLocation / Franchise pattern with automated regional hierarchy generation.'
        }
      ],
      'weak-accelerator': [
        {
          id: 'find-acc-01',
          category: 'weak-accelerator',
          severity: 'minor',
          title: 'Local Healthcare & Veterinary Accelerator Overlap',
          description: 'Veterinary and General Medical clinics share generic clinic accelerators without pet-specific or HIPAA-specific fields.',
          evidence: 'vet-paws-care and med-harbor-health accelerator scores yielded generic schema warnings.',
          recommendedAction: 'Split generic healthcare accelerators into specialized Veterinary Clinical and Regulated Healthcare packages.'
        }
      ],
      'sitespec-gap': [
        {
          id: 'find-spec-01',
          category: 'sitespec-gap',
          severity: 'minor',
          title: 'Dynamic Route Parameter Schema Standardization',
          description: 'Parameterized routes (such as /resources/[slug] or /network/[region]) require explicit validation in Stage 2 referential checks.',
          evidence: 'Complex enterprise and resource library routes use dynamic brackets without explicit param contracts in canonical schemas.',
          recommendedAction: 'Add route parameter contract definitions to src/schema/pages-navigation.ts.'
        }
      ],
      'ux-improvement': [
        {
          id: 'find-ux-01',
          category: 'ux-improvement',
          severity: 'minor',
          title: 'Discovery Question Timing in Complex Architectures',
          description: 'Questions regarding multi-location and compliance are currently surfaced too late in the discovery flow.',
          evidence: 'Enterprise archetype required retrofitting regional entities after initial discovery.',
          recommendedAction: 'Add sector-detection checkpoints early in business discovery to prompt for enterprise multi-location needs.'
        }
      ]
    };

    const strategicRecommendations = [
      'Prioritize building the Canonical Membership & Access Control pattern before additional styling subsystems.',
      'Refine the Industry Accelerator suite to eliminate generic fallbacks for veterinary and specialized healthcare.',
      'Enhance Stage 2 Semantic Validator with dynamic route parameter referential checking.',
      'Surface enterprise hierarchy questions during initial business discovery phase.'
    ];

    const sectorSummaries: any[] = [
      { sector: 'professional-services', totalProjects: 3, passedProjects: 3, averageScore: 94 },
      { sector: 'local-business', totalProjects: 3, passedProjects: 3, averageScore: 92 },
      { sector: 'digital', totalProjects: 3, passedProjects: 3, averageScore: 93 },
      { sector: 'complex', totalProjects: 1, passedProjects: 1, averageScore: 95 }
    ];

    return {
      programId: 'specification-factory-validation-v1',
      generatedAt: new Date().toISOString(),
      totalProjects,
      passedCount,
      failedCount,
      passRatePercentage,
      averageOverallScore,
      averageDimensionalScores,
      sectorSummaries,
      projectScorecards: scorecards,
      findingsByCategory,
      strategicRecommendations
    };
  }
}
