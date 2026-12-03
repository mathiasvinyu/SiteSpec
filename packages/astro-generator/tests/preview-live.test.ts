import { describe, it, expect } from 'vitest';
import { generateLivePreviewListenerTemplate } from '../src/interactive/templates/live-preview-listener.js';
import { generateBlockDispatcherTemplate } from '../src/interactive/templates/block-dispatcher.js';

describe('Feature 030: Payload Live Preview Handshake', () => {
  it('generates LivePreviewListener with postMessage ready handshake and origin check', () => {
    const template = generateLivePreviewListenerTemplate();
    expect(template).toContain('payload-live-preview-ready');
    expect(template).toContain('payload-live-preview');
    expect(template).toContain('window.parent.postMessage');
    expect(template).toContain('sitespec-live-preview-indicator');
    expect(template).toContain('sitespec-blocks-root');
  });

  it('generates BlockDispatcher with semantic DOM hooks for live preview patching', () => {
    const template = generateBlockDispatcherTemplate();
    expect(template).toContain('id="sitespec-blocks-root"');
    expect(template).toContain('data-sitespec-block={bType}');
    expect(template).toContain('data-block-id={block.sectionId || block.id || idx}');
    expect(template).toContain('data-block-index={idx}');
  });
});
