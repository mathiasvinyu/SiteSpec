import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { StudioTokenModifier } from '../../src/studio/token-modifier.js';

describe('Feature 032: Studio Design System Token Modifier', () => {
  const tmpDir = path.resolve(process.cwd(), 'tmp/test-studio-tokens');

  beforeEach(() => {
    fs.mkdirSync(tmpDir, { recursive: true });
    const dummySpec = `
designSystem:
  colors:
    semantic:
      light:
        actionPrimary: "#1e3a8a"
        actionSecondary: "#0284c7"
  effects:
    radii:
      lg: "12px"
`;
    fs.writeFileSync(path.join(tmpDir, 'sitespec.yaml'), dummySpec, 'utf8');
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('reads current design tokens from sitespec.yaml', () => {
    const modifier = new StudioTokenModifier(tmpDir);
    const tokens = modifier.getTokens();
    expect(tokens.actionPrimary).toBe('#1e3a8a');
    expect(tokens.actionSecondary).toBe('#0284c7');
    expect(tokens.radiusLg).toBe('12px');
  });

  it('updates design tokens in sitespec.yaml and returns fresh tokens', () => {
    const modifier = new StudioTokenModifier(tmpDir);
    const result = modifier.updateTokens({
      actionPrimary: '#4f46e5',
      radiusLg: '16px'
    });

    expect(result.success).toBe(true);
    expect(result.tokens.actionPrimary).toBe('#4f46e5');
    expect(result.tokens.radiusLg).toBe('16px');

    const readBack = modifier.getTokens();
    expect(readBack.actionPrimary).toBe('#4f46e5');
    expect(readBack.radiusLg).toBe('16px');
  });
});
