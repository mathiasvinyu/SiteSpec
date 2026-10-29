import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import type { SiteSpecManifest } from '../types.js';

export interface EmitFileEntry {
  filePath: string; // Relative to project root
  content: string | Buffer;
}

export interface SyncResult {
  filesWritten: string[];
  filesRemoved: string[];
}

export function emitProjectFiles(
  outDir: string,
  files: EmitFileEntry[],
  specId: string,
  specRevision?: string
): SyncResult {
  const filesWritten: string[] = [];
  const filesRemoved: string[] = [];
  const manifestPath = path.join(outDir, '.sitespec-manifest.json');

  let oldManifest: SiteSpecManifest | null = null;
  if (fs.existsSync(manifestPath)) {
    try {
      oldManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch {
      oldManifest = null;
    }
  }

  const newManifestFiles: Record<string, { hash: string; byteSize: number }> = {};

  for (const entry of files) {
    const fullPath = path.join(outDir, entry.filePath);
    const parentDir = path.dirname(fullPath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }

    const contentBuffer = Buffer.isBuffer(entry.content)
      ? entry.content
      : Buffer.from(entry.content, 'utf8');

    const hash = crypto.createHash('sha256').update(contentBuffer).digest('hex');
    newManifestFiles[entry.filePath] = {
      hash,
      byteSize: contentBuffer.length
    };

    let needsWrite = true;
    if (fs.existsSync(fullPath)) {
      const existingHash = crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex');
      if (existingHash === hash) {
        needsWrite = false;
      }
    }

    if (needsWrite) {
      fs.writeFileSync(fullPath, contentBuffer);
      filesWritten.push(entry.filePath);
    }
  }

  // Remove files that were tracked in the previous manifest but are not in the new generation
  if (oldManifest && oldManifest.files) {
    for (const oldFile of Object.keys(oldManifest.files)) {
      if (!newManifestFiles[oldFile]) {
        const fullPath = path.join(outDir, oldFile);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
          filesRemoved.push(oldFile);
        }
      }
    }
  }

  const manifest: SiteSpecManifest = {
    generator: '@sitespec/astro-generator',
    generatorVersion: '1.0.0',
    specId,
    specRevision,
    generatedAt: new Date().toISOString(),
    files: newManifestFiles
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  filesWritten.push('.sitespec-manifest.json');

  return { filesWritten, filesRemoved };
}

