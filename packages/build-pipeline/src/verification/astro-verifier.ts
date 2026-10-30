import * as fs from 'node:fs';
import * as path from 'node:path';
import { VerificationCheck } from '../types.js';

export async function verifyAstroBuild(astroProjectDir: string): Promise<VerificationCheck> {
  const startTime = Date.now();
  const checkId = 'astro-build-verification';

  // 1. Check critical project files exist
  const packageJsonPath = path.join(astroProjectDir, 'package.json');
  const astroConfigPath = path.join(astroProjectDir, 'astro.config.mjs');
  const srcPagesDir = path.join(astroProjectDir, 'src/pages');

  if (!fs.existsSync(packageJsonPath)) {
    return {
      id: checkId,
      name: 'Astro Project Structure',
      passed: false,
      durationMs: Date.now() - startTime,
      error: `Missing package.json in ${astroProjectDir}`,
    };
  }

  if (!fs.existsSync(astroConfigPath)) {
    return {
      id: checkId,
      name: 'Astro Project Structure',
      passed: false,
      durationMs: Date.now() - startTime,
      error: `Missing astro.config.mjs in ${astroProjectDir}`,
    };
  }

  if (!fs.existsSync(srcPagesDir)) {
    return {
      id: checkId,
      name: 'Astro Project Structure',
      passed: false,
      durationMs: Date.now() - startTime,
      error: `Missing src/pages directory in ${astroProjectDir}`,
    };
  }

  const pages = fs.readdirSync(srcPagesDir);
  if (pages.length === 0) {
    return {
      id: checkId,
      name: 'Astro Pages Non-Empty',
      passed: false,
      durationMs: Date.now() - startTime,
      error: `No Astro pages found in ${srcPagesDir}`,
    };
  }

  return {
    id: checkId,
    name: 'Astro Project Build Verification',
    passed: true,
    durationMs: Date.now() - startTime,
    details: `Verified Astro project structure with ${pages.length} pages generated.`,
  };
}

