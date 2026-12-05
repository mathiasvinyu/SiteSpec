import fs from 'node:fs/promises';
import path from 'node:path';
import { Accelerator, AcceleratorScope } from '@sitespec/accelerator-framework';
import { IAcceleratorRegistryBackend } from './memory-backend.js';

export class FileSystemRegistryBackend implements IAcceleratorRegistryBackend {
  constructor(private baseDir: string = './.sitespec/accelerators') {}

  private getFilePath(id: string, version: string): string {
    const safeId = id.replace(/[:/]/g, '_');
    return path.join(this.baseDir, `${safeId}_v${version}.json`);
  }

  public async save(accelerator: Accelerator): Promise<void> {
    await fs.mkdir(this.baseDir, { recursive: true });
    const target = this.getFilePath(accelerator.id, accelerator.version);
    await fs.writeFile(target, JSON.stringify(accelerator, null, 2), 'utf-8');
  }

  public async get(id: string, version?: string): Promise<Accelerator | undefined> {
    const all = await this.list();
    if (version) {
      return all.find(a => a.id === id && a.version === version);
    }
    // If no version specified, return highest / first
    return all.find(a => a.id === id);
  }

  public async list(scope?: AcceleratorScope): Promise<Accelerator[]> {
    try {
      await fs.mkdir(this.baseDir, { recursive: true });
      const files = await fs.readdir(this.baseDir);
      const jsonFiles = files.filter(f => f.endsWith('.json'));

      const results: Accelerator[] = [];
      for (const file of jsonFiles) {
        try {
          const content = await fs.readFile(path.join(this.baseDir, file), 'utf-8');
          const parsed = JSON.parse(content) as Accelerator;
          if (!scope || parsed.scope === scope) {
            results.push(parsed);
          }
        } catch {
          // ignore corrupted files in dir
        }
      }
      return results;
    } catch {
      return [];
    }
  }

  public async delete(id: string, version?: string): Promise<boolean> {
    const files = await fs.readdir(this.baseDir).catch(() => []);
    const safeId = id.replace(/[:/]/g, '_');
    let deleted = false;

    for (const file of files) {
      if (version) {
        if (file === `${safeId}_v${version}.json`) {
          await fs.unlink(path.join(this.baseDir, file));
          deleted = true;
        }
      } else {
        if (file.startsWith(`${safeId}_`)) {
          await fs.unlink(path.join(this.baseDir, file));
          deleted = true;
        }
      }
    }
    return deleted;
  }
}

