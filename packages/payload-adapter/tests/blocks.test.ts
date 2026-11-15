import { describe, it, expect } from 'vitest';
import { generatePayloadBlockDefinitions } from '../src/generators/blocks.js';

describe('Payload Block Definitions Generator', () => {
  it('generates standard blocks for visual page layout', () => {
    const blocksCode = generatePayloadBlockDefinitions();

    expect(blocksCode).toContain('export const HeroBlock: Block = {');
    expect(blocksCode).toContain("slug: 'hero'");
    expect(blocksCode).toContain('export const FeaturesBlock: Block = {');
    expect(blocksCode).toContain("slug: 'features'");
    expect(blocksCode).toContain('export const CtaBlock: Block = {');
    expect(blocksCode).toContain("slug: 'cta'");
    expect(blocksCode).toContain('export const RichTextBlock: Block = {');
    expect(blocksCode).toContain("slug: 'richText'");
    expect(blocksCode).toContain('export const pageBlocks: Block[] = [');
  });
});
