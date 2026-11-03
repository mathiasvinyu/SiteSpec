import fs from 'node:fs';
import path from 'node:path';
import yaml from 'yaml';
import type { UnusedEntityReport } from '../types.js';

export class UnusedEntityAnalyzer {
  async analyze(projectRoot: string): Promise<UnusedEntityReport> {
    const definedContentTypes: Map<string, { definedIn: string; description?: string; fields: string[] }> = new Map();
    const referencedContentTypes: Set<string> = new Set();
    const referencedFields: Set<string> = new Set();
    const definedComponents: Map<string, { blueprint: string; definedIn: string }> = new Map();
    const referencedComponents: Set<string> = new Set();

    const examplesDir = path.join(projectRoot, 'examples');
    if (fs.existsSync(examplesDir)) {
      const files = fs.readdirSync(examplesDir);
      for (const file of files) {
        if (file.endsWith('.yaml') || file.endsWith('.json')) {
          try {
            const content = fs.readFileSync(path.join(examplesDir, file), 'utf-8');
            const parsed = file.endsWith('.yaml') ? yaml.parse(content) : JSON.parse(content);
            if (parsed && typeof parsed === 'object') {
              // 1. Gather defined content types
              if (Array.isArray(parsed.contentTypes)) {
                for (const ct of parsed.contentTypes) {
                  if (ct.name) {
                    const fields: string[] = [];
                    if (Array.isArray(ct.fields)) {
                      for (const f of ct.fields) {
                        if (f.name) fields.push(f.name);
                      }
                    }
                    definedContentTypes.set(ct.name, {
                      definedIn: path.join('examples', file),
                      description: ct.description,
                      fields
                    });
                  }
                }
              }

              // 2. Scan pages for references
              if (Array.isArray(parsed.pages)) {
                for (const page of parsed.pages) {
                  if (page.contentBinding) {
                    referencedContentTypes.add(page.contentBinding);
                  }
                  if (Array.isArray(page.sections)) {
                    for (const sec of page.sections) {
                      if (sec.component) {
                        referencedComponents.add(sec.component);
                      }
                      if (sec.contentBinding) {
                        referencedContentTypes.add(sec.contentBinding);
                      }
                    }
                  }
                }
              }
            }
          } catch {
            // ignore
          }
        }
      }
    }

    const unusedContentTypes: UnusedEntityReport['unusedContentTypes'] = [];
    const unusedFields: UnusedEntityReport['unusedFields'] = [];
    const unusedComponents: UnusedEntityReport['unusedComponents'] = [];

    for (const [name, info] of definedContentTypes.entries()) {
      if (!referencedContentTypes.has(name)) {
        unusedContentTypes.push({
          name,
          description: info.description,
          definedIn: info.definedIn
        });
      }
    }

    const totalEntitiesChecked = definedContentTypes.size + definedComponents.size;
    const unusedCount = unusedContentTypes.length + unusedFields.length + unusedComponents.length;

    return {
      unusedContentTypes,
      unusedComponents,
      unusedFields,
      summary: {
        totalEntitiesChecked,
        unusedCount,
        cleanStatus: unusedCount === 0
      }
    };
  }
}

