import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import YAML from 'yaml';
import type { BlueprintBundle } from '@sitespec/sitespec-assembly';

export class BundleLoaderService {
  async loadFromDirectory(dirPath: string): Promise<BlueprintBundle> {
    const parseFile = async (baseNames: string[]) => {
      const extensions = ['.json', '.yaml', '.yml'];
      for (const baseName of baseNames) {
        for (const ext of extensions) {
          const fullPath = join(dirPath, `${baseName}${ext}`);
          try {
            const content = await readFile(fullPath, 'utf8');
            if (ext === '.json') {
              return { data: JSON.parse(content), path: fullPath };
            } else {
              return { data: YAML.parse(content), path: fullPath };
            }
          } catch {
            // Continue trying next extension
          }
        }
      }
      throw new Error(`Could not find blueprint file for '${baseNames.join(" / ")}' (.json/.yaml/.yml) in ${dirPath}`);
    };

    const bp = await parseFile(['business-profile']);
    const ab = await parseFile(['architecture-blueprint']);
    const cb = await parseFile(['content-model', 'content-model-blueprint']);
    const ds = await parseFile(['design-system', 'design-system-blueprint']);

    return {
      businessProfile: bp.data,
      architectureBlueprint: ab.data,
      contentModelBlueprint: cb.data,
      designSystemBlueprint: ds.data,
      metadata: {
        bundleId: `bundle-${Date.now()}`,
        createdAt: new Date().toISOString(),
        sourceLocations: {
          businessProfile: bp.path,
          architectureBlueprint: ab.path,
          contentModelBlueprint: cb.path,
          designSystemBlueprint: ds.path,
        },
        versions: {
          businessProfile: String(bp.data?.metadata?.version || '1.0.0'),
          architectureBlueprint: String(ab.data?.metadata?.version || '1.0.0'),
          contentModelBlueprint: String(cb.data?.blueprint_version || '1.0.0'),
          designSystemBlueprint: String(ds.data?.schemaVersion || '1.0.0'),
        },
      },
    };
  }
}
