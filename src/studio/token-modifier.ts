import * as fs from 'node:fs';
import * as path from 'node:path';
import YAML from 'yaml';
import { resolveTokensToCss } from '@sitespec/astro-generator';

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

  updateTokens(updates: TokenUpdates): { success: boolean; tokens: TokenUpdates } {
    const specPath = this.getSpecPath();
    const content = fs.readFileSync(specPath, 'utf8');
    const doc = YAML.parse(content) as any;

    if (!doc.designSystem) doc.designSystem = {};
    if (!doc.designSystem.colors) doc.designSystem.colors = {};
    if (!doc.designSystem.colors.semantic) doc.designSystem.colors.semantic = {};
    if (!doc.designSystem.colors.semantic.light) doc.designSystem.colors.semantic.light = {};
    if (!doc.designSystem.effects) doc.designSystem.effects = {};
    if (!doc.designSystem.effects.radii) doc.designSystem.effects.radii = {};

    if (updates.actionPrimary) {
      doc.designSystem.colors.semantic.light.actionPrimary = updates.actionPrimary;
    }
    if (updates.actionSecondary) {
      doc.designSystem.colors.semantic.light.actionSecondary = updates.actionSecondary;
    }
    if (updates.backgroundPrimary) {
      doc.designSystem.colors.semantic.light.backgroundPrimary = updates.backgroundPrimary;
    }
    if (updates.radiusLg) {
      doc.designSystem.effects.radii.lg = updates.radiusLg;
    }

    // Persist updated YAML
    fs.writeFileSync(specPath, YAML.stringify(doc, { indent: 2 }));

    // Re-emit tokens.css into web app if apps/web exists
    try {
      const tokensCss = resolveTokensToCss(doc);
      const webTokensPath = path.join(this.projectRoot, 'apps/web/src/styles/tokens.css');
      if (fs.existsSync(path.dirname(webTokensPath))) {
        fs.writeFileSync(webTokensPath, tokensCss, 'utf8');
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
