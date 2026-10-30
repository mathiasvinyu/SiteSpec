import type { ArchitectureBlueprint } from '@sitespec/architecture-blueprint';
import { BlueprintValidator, BlueprintSerializer } from '@sitespec/architecture-blueprint';
import type { BusinessProfile } from '@sitespec/business-discovery';
import { PagePlanner } from '../planners/page-planner.js';
import { NavigationPlanner } from '../planners/navigation-planner.js';
import { ConversionStrategist } from '../planners/conversion-strategist.js';
import { UserJourneyPlanner } from '../planners/journey-planner.js';
import { SectionPlanner } from '../planners/section-planner.js';

export interface GenerateBlueprintOptions {
  generatorVersion?: string;
}

export class InformationArchitectureEngine {
  private pagePlanner: PagePlanner;
  private navigationPlanner: NavigationPlanner;
  private conversionStrategist: ConversionStrategist;
  private journeyPlanner: UserJourneyPlanner;
  private sectionPlanner: SectionPlanner;
  private validator: BlueprintValidator;
  private serializer: BlueprintSerializer;

  constructor() {
    this.pagePlanner = new PagePlanner();
    this.navigationPlanner = new NavigationPlanner();
    this.conversionStrategist = new ConversionStrategist();
    this.journeyPlanner = new UserJourneyPlanner();
    this.sectionPlanner = new SectionPlanner();
    this.validator = new BlueprintValidator();
    this.serializer = new BlueprintSerializer();
  }

  public async generateBlueprint(
    profile: BusinessProfile,
    options?: GenerateBlueprintOptions
  ): Promise<ArchitectureBlueprint> {
    // 1. Synthesize Page Hierarchy
    const rawPages = this.pagePlanner.planPages(profile);

    // 2. Synthesize Section Plans per Page
    const pagesWithSections = this.sectionPlanner.planSectionsForPages(rawPages, profile);

    // 3. Synthesize Navigation Menus
    const navigation = this.navigationPlanner.planNavigation(pagesWithSections, profile);

    // 4. Synthesize Conversion Strategy
    const conversionStrategy = this.conversionStrategist.planConversion(pagesWithSections, profile);

    // 5. Synthesize User Journeys
    const userJourneys = this.journeyPlanner.planJourneys(pagesWithSections, profile);

    // 6. Assemble Blueprint
    const generatorVersion = options?.generatorVersion || '1.0.0';
    const timestamp = new Date().toISOString();

    const blueprint: ArchitectureBlueprint = {
      metadata: {
        id: `bp_${Date.now()}`,
        version: 1,
        status: 'draft',
        sourceProfileId: profile.overview.name.toLowerCase().replace(/\s+/g, '_'),
        sourceProfileVersion: profile.metadata.version || 1,
        sourceProfileHash: this.serializer.computeIntegrityHash(profile as any),
        createdAt: timestamp,
        updatedAt: timestamp,
        generatorVersion
      },
      siteName: profile.overview.name,
      industry: profile.overview.industry,
      businessModel: profile.overview.businessModel,
      pages: pagesWithSections,
      navigation,
      userJourneys,
      conversionStrategy
    };

    // 7. Validate Graph and Structural Invariants
    const report = this.validator.validate(blueprint);
    if (!report.isValid) {
      throw new Error(
        `Generated Architecture Blueprint failed validation: ${report.errors.map(e => e.message).join('; ')}`
      );
    }

    return blueprint;
  }
}

