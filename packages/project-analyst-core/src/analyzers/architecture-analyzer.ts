import fs from 'node:fs';
import path from 'node:path';
import yaml from 'yaml';
import { CitationBuilder } from '../context/citation-builder.js';
import type { SourceCitation } from '../types.js';

export interface ArchitectureInsights {
  structureOverview: string;
  rationalePoints: string[];
  citations: SourceCitation[];
}

export class ArchitectureAnalyzer {
  async analyze(projectRoot: string): Promise<ArchitectureInsights> {
    const builder = new CitationBuilder();
    const rationalePoints: string[] = [];

    // 1. Inspect constitution if exists
    const constitutionPath = path.join(projectRoot, '.specify', 'memory', 'constitution.md');
    if (fs.existsSync(constitutionPath)) {
      builder.addSpecificationCitation(
        '.specify/memory/constitution.md',
        'Constitution Principles (I. The Specification Is The Product, XI. Separation Of Concerns)'
      );
      rationalePoints.push(
        'Decoupled Blueprint Isolation: Architecture, Content, and Design blueprints are decoupled to maintain framework/CMS portability (Constitution Principles IV, V, XI).'
      );
    }

    // 2. Inspect root or example specifications
    const examplesDir = path.join(projectRoot, 'examples');
    let pagesCount = 0;
    let contentTypesCount = 0;

    if (fs.existsSync(examplesDir)) {
      const files = fs.readdirSync(examplesDir);
      for (const file of files) {
        if (file.endsWith('.yaml') || file.endsWith('.json')) {
          try {
            const content = fs.readFileSync(path.join(examplesDir, file), 'utf-8');
            const parsed = file.endsWith('.yaml') ? yaml.parse(content) : JSON.parse(content);
            if (parsed && typeof parsed === 'object') {
              if (Array.isArray(parsed.pages)) pagesCount += parsed.pages.length;
              if (Array.isArray(parsed.contentTypes)) contentTypesCount += parsed.contentTypes.length;
              builder.addSpecificationCitation(
                path.join('examples', file),
                `Canonical specification '${parsed.metadata?.name || file}' with ${pagesCount} pages and ${contentTypesCount} content types`
              );
            }
          } catch {
            // ignore parsing error in sample exploration
          }
        }
      }
    }

    // 3. Inspect packages structure for blueprint separation
    const packagesDir = path.join(projectRoot, 'packages');
    if (fs.existsSync(packagesDir)) {
      rationalePoints.push(
        'Component & Design Token Modularization: Page blueprints bind to reusable design system tokens and abstract content schemas rather than concrete frontend code.'
      );
      rationalePoints.push(
        'Deterministic Compilation Readiness: The specification hierarchy maps directly to deterministic target generators (Astro / WordPress) with zero ambient heuristics.'
      );
    }

    const structureOverview = `The project is structured according to the SiteSpec Canonical Specification architecture. It maintains clear separation between Information Architecture (pages and routing), Content Modeling (reusable types and fields), Design Strategy (tokens and styling rules), and Governance (review cycles and audit trail).`;

    return {
      structureOverview,
      rationalePoints,
      citations: builder.build()
    };
  }
}

