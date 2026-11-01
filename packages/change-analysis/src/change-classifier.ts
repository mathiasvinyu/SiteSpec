import type { SemanticChange, ChangeClassificationType, ChangeCategory } from './types.js';
import { classifyBusinessChanges } from './classifiers/business-classifier.js';
import { classifyArchitectureChanges } from './classifiers/architecture-classifier.js';
import { classifyContentChanges } from './classifiers/content-classifier.js';
import { classifyDesignChanges } from './classifiers/design-classifier.js';

export class ChangeClassifier {
  classify(source: any, target: any, contextHint: 'BUSINESS' | 'ARCHITECTURE' | 'CONTENT' | 'DESIGN' | 'SITESPEC' | 'AUTO' = 'AUTO'): SemanticChange[] {
    const changes: SemanticChange[] = [];

    const isSiteSpec = (doc: any) => doc && (doc.schemaVersion || doc.metadata || doc.architecture || doc.content || doc.design);

    if (contextHint === 'SITESPEC' || (contextHint === 'AUTO' && (isSiteSpec(source) || isSiteSpec(target)))) {
      // Full SiteSpec diff (or objects with architecture/pages, content/entities, etc.)
      const srcBiz = source?.business || source?.businessProfile || (source?.goals ? source : undefined);
      const tgtBiz = target?.business || target?.businessProfile || (target?.goals ? target : undefined);
      const srcArch = source?.architecture || (source?.pages ? source : undefined);
      const tgtArch = target?.architecture || (target?.pages ? target : undefined);
      const srcContent = source?.content || source?.contentModel || (source?.entities ? source : undefined);
      const tgtContent = target?.content || target?.contentModel || (target?.entities ? target : undefined);
      const srcDesign = source?.design || source?.designSystem || (source?.tokens ? source : undefined);
      const tgtDesign = target?.design || target?.designSystem || (target?.tokens ? target : undefined);

      changes.push(...classifyBusinessChanges(srcBiz, tgtBiz, 'business'));
      changes.push(...classifyArchitectureChanges(srcArch, tgtArch, 'architecture'));
      changes.push(...classifyContentChanges(srcContent, tgtContent, 'content'));
      changes.push(...classifyDesignChanges(srcDesign, tgtDesign, 'design'));

      // Metadata changes
      if (source?.metadata?.name !== target?.metadata?.name && (source?.metadata?.name || target?.metadata?.name)) {
        changes.push({
          id: 'meta_site_name_mod',
          type: 'MODIFIED',
          category: 'SITESPEC_METADATA',
          path: 'metadata.name',
          identifier: 'site_name',
          label: 'Site Name',
          oldValue: source?.metadata?.name,
          newValue: target?.metadata?.name
        });
      }
      return changes;
    }

    if (contextHint === 'BUSINESS' || source?.goals || target?.goals) {
      return classifyBusinessChanges(source, target, 'business');
    }

    if (contextHint === 'ARCHITECTURE' || source?.pages || target?.pages) {
      return classifyArchitectureChanges(source, target, 'architecture');
    }

    if (contextHint === 'CONTENT' || source?.entities || target?.entities) {
      return classifyContentChanges(source, target, 'content');
    }

    if (contextHint === 'DESIGN' || source?.tokens || target?.tokens) {
      return classifyDesignChanges(source, target, 'design');
    }

    // Default fallback
    return classifyArchitectureChanges(source, target);
  }
}
