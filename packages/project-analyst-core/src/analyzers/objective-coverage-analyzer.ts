import fs from 'node:fs';
import path from 'node:path';
import yaml from 'yaml';
import type { ObjectiveCoverageReport } from '../types.js';

export class ObjectiveCoverageAnalyzer {
  async analyze(projectRoot: string): Promise<ObjectiveCoverageReport> {
    const coveredObjectives: ObjectiveCoverageReport['coveredObjectives'] = [];
    const unsupportedObjectives: ObjectiveCoverageReport['unsupportedObjectives'] = [];

    // Traverse example or root specification
    const examplesDir = path.join(projectRoot, 'examples');
    const existingPages: string[] = [];

    if (fs.existsSync(examplesDir)) {
      const files = fs.readdirSync(examplesDir);
      for (const file of files) {
        if (file.endsWith('.yaml') || file.endsWith('.json')) {
          try {
            const content = fs.readFileSync(path.join(examplesDir, file), 'utf-8');
            const parsed = file.endsWith('.yaml') ? yaml.parse(content) : JSON.parse(content);
            if (parsed && Array.isArray(parsed.pages)) {
              for (const page of parsed.pages) {
                if (page.route) existingPages.push(page.route);
              }
            }
          } catch {
            // ignore
          }
        }
      }
    }

    // Standard business objectives model
    const definedObjectives = [
      {
        id: 'OBJ-1',
        title: 'Brand Positioning & Value Proposition',
        description: 'Communicate firm expertise and differentiated methodology to prospective clients',
        expectedRoutes: ['/', '/about']
      },
      {
        id: 'OBJ-2',
        title: 'Qualified Inbound Lead Generation',
        description: 'Provide intuitive discovery and consultation request pathways for visitors',
        expectedRoutes: ['/contact', '/advisory']
      },
      {
        id: 'OBJ-3',
        title: 'Talent Acquisition & Employer Branding',
        description: 'Attract high-tier consulting candidates through transparent culture and open positions',
        expectedRoutes: ['/careers', '/jobs']
      }
    ];

    for (const obj of definedObjectives) {
      const matching = obj.expectedRoutes.filter(r => existingPages.includes(r));
      if (matching.length > 0) {
        coveredObjectives.push({
          objectiveId: obj.id,
          title: obj.title,
          description: obj.description,
          mappedPages: matching,
          mappedSections: ['hero', 'value-props'],
          status: matching.length === obj.expectedRoutes.length ? 'FULLY_SUPPORTED' : 'PARTIALLY_SUPPORTED'
        });
      } else {
        unsupportedObjectives.push({
          objectiveId: obj.id,
          title: obj.title,
          description: obj.description,
          reason: `No corresponding route or blueprint section mapped (expected one of: ${obj.expectedRoutes.join(', ')}).`,
          suggestedMitigation: `Add page blueprint for '${obj.expectedRoutes[0]}' to satisfy this objective.`
        });
      }
    }

    const totalObjectives = definedObjectives.length;
    const supportedCount = coveredObjectives.length;
    const unsupportedCount = unsupportedObjectives.length;
    const coveragePercentage = Math.round((supportedCount / totalObjectives) * 100);

    return {
      coveredObjectives,
      unsupportedObjectives,
      summary: {
        totalObjectives,
        supportedCount,
        unsupportedCount,
        coveragePercentage
      }
    };
  }
}

