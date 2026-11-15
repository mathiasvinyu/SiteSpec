import { describe, it, expect } from 'vitest';
import {
  serializeLexicalNode,
  serializeRichText,
  escapeHtml,
  FORMAT_FLAGS,
} from '../src/serializers/lexical-serializer.js';

describe('Lexical AST Serializer', () => {
  it('escapes dangerous HTML characters', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
    expect(escapeHtml("Tom & Jerry's")).toBe('Tom &amp; Jerry&#039;s');
  });

  it('serializes text node with no format', () => {
    const node = { type: 'text', text: 'Hello world', format: 0 };
    expect(serializeLexicalNode(node)).toBe('Hello world');
  });

  it('serializes text node with single formats', () => {
    expect(serializeLexicalNode({ type: 'text', text: 'Bold', format: FORMAT_FLAGS.BOLD })).toBe(
      '<strong>Bold</strong>'
    );
    expect(serializeLexicalNode({ type: 'text', text: 'Italic', format: FORMAT_FLAGS.ITALIC })).toBe(
      '<em>Italic</em>'
    );
    expect(serializeLexicalNode({ type: 'text', text: 'Underline', format: FORMAT_FLAGS.UNDERLINE })).toBe(
      '<u>Underline</u>'
    );
    expect(serializeLexicalNode({ type: 'text', text: 'Strike', format: FORMAT_FLAGS.STRIKETHROUGH })).toBe(
      '<s>Strike</s>'
    );
    expect(serializeLexicalNode({ type: 'text', text: 'Code', format: FORMAT_FLAGS.CODE })).toBe(
      '<code>Code</code>'
    );
  });

  it('serializes text node with combined bitmask formats (e.g. bold + italic + code)', () => {
    const combinedFormat = FORMAT_FLAGS.BOLD | FORMAT_FLAGS.ITALIC | FORMAT_FLAGS.CODE;
    const result = serializeLexicalNode({
      type: 'text',
      text: 'Formatted Code',
      format: combinedFormat,
    });
    expect(result).toBe('<code><em><strong>Formatted Code</strong></em></code>');
  });

  it('serializes paragraph with child text nodes', () => {
    const paragraph = {
      type: 'paragraph',
      children: [
        { type: 'text', text: 'This is ' },
        { type: 'text', text: 'bold', format: FORMAT_FLAGS.BOLD },
        { type: 'text', text: ' and ' },
        { type: 'text', text: 'italic', format: FORMAT_FLAGS.ITALIC },
        { type: 'text', text: '.' },
      ],
    };
    expect(serializeLexicalNode(paragraph)).toBe(
      '<p>This is <strong>bold</strong> and <em>italic</em>.</p>'
    );
  });

  it('serializes headings of all levels', () => {
    const h1 = { type: 'heading', tag: 'h1', children: [{ type: 'text', text: 'Main Title' }] };
    const h3 = { type: 'heading', tag: 'h3', children: [{ type: 'text', text: 'Sub Section' }] };
    expect(serializeLexicalNode(h1)).toBe('<h1>Main Title</h1>');
    expect(serializeLexicalNode(h3)).toBe('<h3>Sub Section</h3>');
  });

  it('serializes bullet and numbered lists with list items', () => {
    const bulletList = {
      type: 'list',
      listType: 'bullet',
      children: [
        { type: 'listitem', children: [{ type: 'text', text: 'Item 1' }] },
        { type: 'listitem', children: [{ type: 'text', text: 'Item 2' }] },
      ],
    };
    expect(serializeLexicalNode(bulletList)).toBe('<ul><li>Item 1</li><li>Item 2</li></ul>');

    const numList = {
      type: 'list',
      listType: 'number',
      children: [
        { type: 'listitem', children: [{ type: 'text', text: 'Step 1' }] },
        { type: 'listitem', children: [{ type: 'text', text: 'Step 2' }] },
      ],
    };
    expect(serializeLexicalNode(numList)).toBe('<ol><li>Step 1</li><li>Step 2</li></ol>');
  });

  it('serializes blockquotes', () => {
    const quote = {
      type: 'quote',
      children: [{ type: 'text', text: 'Simplicity is prerequisite for reliability.' }],
    };
    expect(serializeLexicalNode(quote)).toBe('<blockquote>Simplicity is prerequisite for reliability.</blockquote>');
  });

  it('serializes external hyperlinks with target and rel', () => {
    const link = {
      type: 'link',
      fields: {
        url: 'https://sitespec.dev',
        newTab: true,
      },
      children: [{ type: 'text', text: 'SiteSpec Official' }],
    };
    expect(serializeLexicalNode(link)).toBe(
      '<a href="https://sitespec.dev" target="_blank" rel="noopener noreferrer">SiteSpec Official</a>'
    );
  });

  it('serializes internal deep-link CMS document relationships', () => {
    const internalLink = {
      type: 'link',
      fields: {
        linkType: 'internal',
        doc: {
          relationTo: 'services',
          value: { slug: 'cloud-infrastructure' },
        },
      },
      children: [{ type: 'text', text: 'Cloud Infrastructure Service' }],
    };
    expect(serializeLexicalNode(internalLink)).toBe(
      '<a href="/services/cloud-infrastructure">Cloud Infrastructure Service</a>'
    );
  });

  it('serializes embedded upload / media images with figure and figcaption', () => {
    const upload = {
      type: 'upload',
      relationTo: 'media',
      value: {
        url: 'https://cdn.example.com/architecture.png',
        alt: 'Architecture Diagram',
        width: 1200,
        height: 600,
        caption: {
          children: [{ type: 'text', text: 'Figure 1: High Level System Architecture' }],
        },
      },
    };

    expect(serializeLexicalNode(upload)).toBe(
      '<figure><img src="https://cdn.example.com/architecture.png" alt="Architecture Diagram" width="1200" height="600" loading="lazy" /><figcaption>Figure 1: High Level System Architecture</figcaption></figure>'
    );
  });

  it('handles complete Lexical root documents via serializeRichText', () => {
    const lexicalDoc = {
      root: {
        type: 'root',
        children: [
          {
            type: 'heading',
            tag: 'h2',
            children: [{ type: 'text', text: 'Executive Overview' }],
          },
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'Welcome to our platform. Read ' },
              {
                type: 'link',
                fields: { url: 'https://example.com' },
                children: [{ type: 'text', text: 'the documentation' }],
              },
              { type: 'text', text: '.' },
            ],
          },
        ],
      },
    };

    const html = serializeRichText(lexicalDoc);
    expect(html).toBe(
      '<h2>Executive Overview</h2><p>Welcome to our platform. Read <a href="https://example.com">the documentation</a>.</p>'
    );
  });

  it('handles plain text and array fallbacks gracefully', () => {
    expect(serializeRichText('Plain text string')).toBe('Plain text string');
    expect(
      serializeRichText([
        { type: 'paragraph', children: [{ type: 'text', text: 'Para 1' }] },
        { type: 'paragraph', children: [{ type: 'text', text: 'Para 2' }] },
      ])
    ).toBe('<p>Para 1</p><p>Para 2</p>');
    expect(serializeRichText(null)).toBe('');
  });
});
