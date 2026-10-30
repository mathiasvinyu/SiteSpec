import * as fs from 'node:fs';
import * as path from 'node:path';
import { computeStringSha256 } from '../packaging/checksum.js';

export class CacheManager {
  private cacheDir: string;

  constructor(baseDir: string = process.cwd()) {
    this.cacheDir = path.join(baseDir, '.sitespec-cache');
  }

  getSpecHash(specContent: string): string {
    return computeStringSha256(specContent);
  }

  isCached(specHash: string, environment: string): boolean {
    const metaPath = path.join(this.cacheDir, `${specHash}-${environment}.json`);
    return fs.existsSync(metaPath);
  }

  saveCacheMetadata(specHash: string, environment: string, metadata: Record<string, unknown>): void {
    fs.mkdirSync(this.cacheDir, { recursive: true });
    const metaPath = path.join(this.cacheDir, `${specHash}-${environment}.json`);
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
  }

  clear(): void {
    if (fs.existsSync(this.cacheDir)) {
      fs.rmSync(this.cacheDir, { recursive: true, force: true });
    }
  }
}

