import * as fs from 'node:fs';
import * as path from 'node:path';
import YAML from 'yaml';
import { resolveTokensToCss } from '@sitespec/astro-generator';
import { SpecEditor, type ApplyOptions, type EditOp } from '../blueprint/spec-editor.js';
import { unwrapEdit } from './edit-errors.js';
import { readableTextOn } from './readable-text.js';

export interface TokenUpdates {
  actionPrimary?: string;
  actionSecondary?: string;
  backgroundPrimary?: string;
  radiusLg?: string;
}

export class StudioTokenModifier {
  constructor(private projectRoot: string) {}

  private getSpecPath(): string {
    const yamlPath = path.join(this.projectRoot, 'sitespec.yaml');
    if (fs.existsSync(yamlPath)) return yamlPath;
    const ymlPath = path.join(this.projectRoot, 'sitespec.yml');
    if (fs.existsSync(ymlPath)) return ymlPath;
    throw new Error(`sitespec.yaml not found in ${this.projectRoot}`);
  }

  getTokens(): TokenUpdates {
    const specPath = this.getSpecPath();
    const content = fs.readFileSync(specPath, 'utf8');
    const doc = YAML.parse(content) as any;

    const colors = doc?.designSystem?.colors?.semantic?.light || {};
    const radii = doc?.designSystem?.effects?.radii || {};

    return {
      actionPrimary: colors.actionPrimary || '#4f46e5',
      actionSecondary: colors.actionSecondary || '#0284c7',
      backgroundPrimary: colors.backgroundPrimary || '#ffffff',
      radiusLg: radii.lg || '12px'
    };
  }

  updateTokens(updates: TokenUpdates, edit: ApplyOptions = {}): { success: boolean; tokens: TokenUpdates } {
    const specPath = this.getSpecPath();
    const light = ['designSystem', 'colors', 'semantic', 'light'];
    const ops: EditOp[] = [];

    if (updates.actionPrimary) {
      ops.push({ op: 'set', path: [...light, 'actionPrimary'], value: updates.actionPrimary });
      // The text on the brand colour must stay readable on whatever colour was chosen.
      ops.push({ op: 'set', path: [...light, 'textOnBrand'], value: readableTextOn(updates.actionPrimary) });
    }
    if (updates.actionSecondary) ops.push({ op: 'set', path: [...light, 'actionSecondary'], value: updates.actionSecondary });
    if (updates.backgroundPrimary) ops.push({ op: 'set', path: [...light, 'backgroundPrimary'], value: updates.backgroundPrimary });
    if (updates.radiusLg) ops.push({ op: 'set', path: ['designSystem', 'effects', 'radii', 'lg'], value: updates.radiusLg });

    // Comments survive, the hash is re-stamped, an invalid change is refused, and an approved spec is protected.
    unwrapEdit(new SpecEditor(specPath).apply(ops, edit));
    const doc = YAML.parse(fs.readFileSync(specPath, 'utf8')) as any;

    // Re-emit tokens.css into web app if apps/web or site exists
    try {
      const tokensCss = resolveTokensToCss(doc);
      for (const rel of ['apps/web/src/styles/tokens.css', 'site/src/styles/tokens.css']) {
        const webTokensPath = path.join(this.projectRoot, rel);
        if (fs.existsSync(path.dirname(webTokensPath))) {
          fs.writeFileSync(webTokensPath, tokensCss, 'utf8');
        }
      }
    } catch {
      // Ignored if outside an emitted workspace
    }

    return {
      success: true,
      tokens: this.getTokens()
    };
  }
}
