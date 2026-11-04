import { Accelerator } from '@sitespec/accelerator-framework';
import { validateAccelerator } from '@sitespec/accelerator-validation';
import { BlueprintImpactAnalyzer, BlueprintImpact } from './impact-analyzer.js';

export interface RecommendationSummary {
  category: 'architecture' | 'content' | 'design' | 'discovery';
  count: number;
  items: string[];
}

export interface AcceleratorApplicationResult {
  applicationId: string;
  projectId: string;
  appliedAccelerators: { id: string; version: string }[];
  impacts: BlueprintImpact[];
  summary: RecommendationSummary[];
  generatedBlueprint: {
    discovery: any;
    architecture: any;
    content: any;
    design: any;
  };
  provenance: {
    appliedAt: string;
    engineVersion: string;
  };
}

export class AcceleratorApplicationEngine {
  private impactAnalyzer = new BlueprintImpactAnalyzer();

  public async apply(
    baseAccelerators: Accelerator[],
    projectId = 'unnamed-project',
    preferences?: {
      companyName?: string;
      toneOfVoice?: string;
      brandColors?: { primary?: string; secondary?: string; accent?: string };
    }
  ): Promise<AcceleratorApplicationResult> {
    if (!baseAccelerators || baseAccelerators.length === 0) {
      throw new Error('At least one accelerator must be provided to AcceleratorApplicationEngine.apply');
    }

    // Validate accelerators first
    for (const acc of baseAccelerators) {
      const val = validateAccelerator(acc);
      if (!val.valid) {
        throw new Error(`Cannot apply invalid accelerator '${acc.id}': ${val.diagnostics.map(d => d.message).join(', ')}`);
      }
    }

    const primaryAccelerator = baseAccelerators[0];
    const impacts = this.impactAnalyzer.analyzeImpact(primaryAccelerator);

    // Apply company preferences if provided
    const designPalette = { ...primaryAccelerator.design.palette };
    if (preferences?.brandColors?.primary) {
      designPalette.primary = preferences.brandColors.primary;
      impacts.push({
        category: 'design',
        action: 'modified',
        targetId: 'palette.primary',
        summary: `Overrode primary brand color to '${preferences.brandColors.primary}' from company preferences`
      });
    }
    if (preferences?.brandColors?.secondary) {
      designPalette.secondary = preferences.brandColors.secondary;
    }

    // Build canonical blueprint representation
    const generatedBlueprint = {
      discovery: {
        companyName: preferences?.companyName || 'New Project',
        targetAudience: primaryAccelerator.discovery.targetAudience,
        primaryGoals: primaryAccelerator.discovery.primaryGoals,
        kpis: primaryAccelerator.discovery.kpis,
        questions: primaryAccelerator.discovery.questions
      },
      architecture: {
        pages: primaryAccelerator.architecture.pages.map(p => ({
          ...p,
          sourceAccelerator: primaryAccelerator.id
        })),
        navigation: primaryAccelerator.architecture.navigation,
        routes: primaryAccelerator.architecture.routes
      },
      content: {
        entities: primaryAccelerator.content.entities.map(e => ({
          ...e,
          sourceAccelerator: primaryAccelerator.id
        })),
        taxonomies: primaryAccelerator.content.taxonomies,
        relationships: primaryAccelerator.content.relationships
      },
      design: {
        traits: primaryAccelerator.design.traits,
        palette: designPalette,
        typography: primaryAccelerator.design.typography,
        spacing: primaryAccelerator.design.spacing
      }
    };

    const summary: RecommendationSummary[] = [
      {
        category: 'discovery',
        count: primaryAccelerator.discovery.questions.length,
        items: primaryAccelerator.discovery.questions.map(q => q.prompt)
      },
      {
        category: 'architecture',
        count: primaryAccelerator.architecture.pages.length,
        items: primaryAccelerator.architecture.pages.map(p => `${p.title} (${p.slug})`)
      },
      {
        category: 'content',
        count: primaryAccelerator.content.entities.length,
        items: primaryAccelerator.content.entities.map(e => e.name)
      },
      {
        category: 'design',
        count: primaryAccelerator.design.traits.length,
        items: primaryAccelerator.design.traits.map(t => `${t.name}: ${t.value}`)
      }
    ];

    return {
      applicationId: `app_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      projectId,
      appliedAccelerators: baseAccelerators.map(a => ({ id: a.id, version: a.version })),
      impacts,
      summary,
      generatedBlueprint,
      provenance: {
        appliedAt: new Date().toISOString(),
        engineVersion: '1.0.0'
      }
    };
  }
}

