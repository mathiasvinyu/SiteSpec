import * as fs from 'node:fs';
import * as crypto from 'node:crypto';
import * as path from 'node:path';

export function computeFileSha256(filePath: string): string {
  const content = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(content).digest('hex');
}

export function computeStringSha256(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

export function computeDirectoryChecksums(
  dirPath: string,
  baseDir: string = dirPath
): Record<string, string> {
  const checksums: Record<string, string> = {};
  if (!fs.existsSync(dirPath)) {
    return checksums;
  }

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      Object.assign(checksums, computeDirectoryChecksums(fullPath, baseDir));
    } else if (entry.isFile()) {
      const relPath = path.relative(baseDir, fullPath);
      checksums[relPath] = computeFileSha256(fullPath);
    }
  }

  return checksums;
}

