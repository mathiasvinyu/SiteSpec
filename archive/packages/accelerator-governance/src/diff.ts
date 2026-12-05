import { Accelerator } from '@sitespec/accelerator-framework';

export interface SemanticDiffNode {
  path: string;
  kind: 'added' | 'removed' | 'modified';
  before?: any;
  after?: any;
  description: string;
}

export class AcceleratorDiffEngine {
  public computeBaselineDiff(
    baselineAccelerator: Accelerator,
    modifiedBlueprint: {
      architecture?: { pages?: any[] };
      content?: { entities?: any[] };
      design?: { palette?: any };
    }
  ): SemanticDiffNode[] {
    const diffs: SemanticDiffNode[] = [];

    // Check Pages
    const basePages = new Map(baselineAccelerator.architecture.pages.map(p => [p.slug, p]));
    const modifiedPages = new Map((modifiedBlueprint.architecture?.pages || []).map((p: any) => [p.slug, p]));

    for (const [slug, mPage] of modifiedPages.entries()) {
      if (!basePages.has(slug)) {
        diffs.push({
          path: `architecture.pages.${slug}`,
          kind: 'added',
          after: mPage.title,
          description: `Custom page '${mPage.title}' (${slug}) added to project`
        });
      }
    }

    for (const [slug, bPage] of basePages.entries()) {
      if (!modifiedPages.has(slug)) {
        diffs.push({
          path: `architecture.pages.${slug}`,
          kind: 'removed',
          before: bPage.title,
          description: `Recommended page '${bPage.title}' (${slug}) removed from project`
        });
      }
    }

    // Check Design
    const basePrimary = baselineAccelerator.design.palette.primary;
    const modPrimary = modifiedBlueprint.design?.palette?.primary;
    if (modPrimary && modPrimary !== basePrimary) {
      diffs.push({
        path: 'design.palette.primary',
        kind: 'modified',
        before: basePrimary,
        after: modPrimary,
        description: `Primary brand color modified from ${basePrimary} to ${modPrimary}`
      });
    }

    return diffs;
  }
}

