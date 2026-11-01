import * as fs from 'node:fs';
import * as path from 'node:path';
import * as yaml from 'yaml';
import type { VersionSnapshot, VersionTimeline } from './types.js';

export class VersionTimelineService {
  loadSnapshotFromFile(filePath: string, versionId?: string): VersionSnapshot {
    const content = fs.readFileSync(filePath, 'utf-8');
    const ext = path.extname(filePath).toLowerCase();
    const parsed = ext === '.yaml' || ext === '.yml' ? yaml.parse(content) : JSON.parse(content);
    const ver = versionId || parsed.schemaVersion || parsed.version || path.basename(filePath);

    return {
      version: ver,
      tag: parsed.tag,
      createdAt: parsed.updatedAt || parsed.createdAt || new Date().toISOString(),
      author: parsed.author || 'Reviewer',
      description: parsed.metadata?.description || parsed.description || `Snapshot from ${path.basename(filePath)}`,
      spec: parsed
    };
  }

  loadTimelineFromDirectory(dirPath: string): VersionTimeline {
    if (!fs.existsSync(dirPath)) {
      return { revisions: [], currentVersion: '' };
    }

    const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.yaml') || f.endsWith('.yml') || f.endsWith('.json'));
    const snapshots: VersionSnapshot[] = [];

    for (const file of files) {
      try {
        const fullPath = path.join(dirPath, file);
        snapshots.push(this.loadSnapshotFromFile(fullPath));
      } catch {
        // Skip invalid files
      }
    }

    // Sort by createdAt or filename
    snapshots.sort((a, b) => a.version.localeCompare(b.version, undefined, { numeric: true }));

    return {
      revisions: snapshots,
      currentVersion: snapshots.length > 0 ? snapshots[snapshots.length - 1].version : ''
    };
  }
}

