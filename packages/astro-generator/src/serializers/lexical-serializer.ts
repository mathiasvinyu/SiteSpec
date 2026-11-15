/**
 * Universal Rich Text AST Serializer for Payload Lexical & Portable Text.
 * Compiles AST node trees into sanitized semantic HTML on the server.
 */

export interface SerializerOptions {
  /**
   * Resolves internal document references to clean frontend URLs.
   * e.g. (relationTo: 'services', doc: { slug: 'cloud-consulting' }) => '/services/cloud-consulting'
   */
  resolveRelationshipUrl?: (relationTo: string, doc: any) => string | undefined;
}

export const FORMAT_FLAGS = {
  BOLD: 1,
  ITALIC: 2,
  STRIKETHROUGH: 4,
  UNDERLINE: 8,
  CODE: 16,
  SUBSCRIPT: 32,
  SUPERSCRIPT: 64,
} as const;

/**
 * Escape HTML characters to protect against XSS injection.
 */
export function escapeHtml(str: string): string {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Resolves relationship link URLs based on collection relation and document slug or id.
 */
function defaultResolveUrl(relationTo: string, doc: any): string {
  const slug = doc?.slug || (typeof doc === 'string' ? doc : doc?.id);
  if (!slug) return '#';

  // Standard collection URL prefix mappings
  const prefixMap: Record<string, string> = {
    pages: '',
    services: '/services',
    'case-studies': '/case-studies',
    posts: '/posts',
    articles: '/articles',
  };

  const prefix = prefixMap[relationTo] ?? `/${relationTo}`;
  return prefix ? `${prefix}/${slug}` : `/${slug}`;
}

/**
 * Serializes a single Lexical node into HTML.
 */
export function serializeLexicalNode(node: any, options: SerializerOptions = {}): string {
  if (!node) return '';

  // Plain string node fallback
  if (typeof node === 'string') {
    return escapeHtml(node);
  }

  // 1. Text node with bitmask formatting
  if (node.type === 'text') {
    let text = escapeHtml(node.text || '');
    const format = typeof node.format === 'number' ? node.format : 0;

    if (format & FORMAT_FLAGS.BOLD) {
      text = `<strong>${text}</strong>`;
    }
    if (format & FORMAT_FLAGS.ITALIC) {
      text = `<em>${text}</em>`;
    }
    if (format & FORMAT_FLAGS.UNDERLINE) {
      text = `<u>${text}</u>`;
    }
    if (format & FORMAT_FLAGS.STRIKETHROUGH) {
      text = `<s>${text}</s>`;
    }
    if (format & FORMAT_FLAGS.CODE) {
      text = `<code>${text}</code>`;
    }
    if (format & FORMAT_FLAGS.SUBSCRIPT) {
      text = `<sub>${text}</sub>`;
    }
    if (format & FORMAT_FLAGS.SUPERSCRIPT) {
      text = `<sup>${text}</sup>`;
    }

    return text;
  }

  // Helper to serialize children recursively
  const serializeChildren = (children?: any[]): string => {
    if (!Array.isArray(children)) return '';
    return children.map((child) => serializeLexicalNode(child, options)).join('');
  };

  // 2. Element nodes
  switch (node.type) {
    case 'root':
      return serializeChildren(node.children);

    case 'paragraph': {
      const content = serializeChildren(node.children);
      return `<p>${content}</p>`;
    }

    case 'heading': {
      const tag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tag) ? node.tag : 'h2';
      const content = serializeChildren(node.children);
      return `<${tag}>${content}</${tag}>`;
    }

    case 'list': {
      const tag = node.tag === 'ol' || node.listType === 'number' ? 'ol' : 'ul';
      const content = serializeChildren(node.children);
      return `<${tag}>${content}</${tag}>`;
    }

    case 'listitem': {
      const content = serializeChildren(node.children);
      return `<li>${content}</li>`;
    }

    case 'quote': {
      const content = serializeChildren(node.children);
      return `<blockquote>${content}</blockquote>`;
    }

    case 'link': {
      const content = serializeChildren(node.children);
      let href = '#';
      let targetAttr = '';
      let relAttr = '';

      const fields = node.fields || {};
      if (fields.linkType === 'internal' && fields.doc?.relationTo) {
        const resolver = options.resolveRelationshipUrl || defaultResolveUrl;
        href = resolver(fields.doc.relationTo, fields.doc.value) || '#';
      } else if (fields.url) {
        href = fields.url;
      }

      if (fields.newTab) {
        targetAttr = ' target="_blank"';
        relAttr = ' rel="noopener noreferrer"';
      }

      return `<a href="${escapeHtml(href)}"${targetAttr}${relAttr}>${content}</a>`;
    }

    case 'upload': {
      const value = node.value || {};
      const url = value.url || '';
      const alt = value.alt || value.filename || '';
      const caption = value.caption ? serializeChildren(value.caption.children || [value.caption]) : '';

      if (!url) return '';

      const widthAttr = value.width ? ` width="${value.width}"` : '';
      const heightAttr = value.height ? ` height="${value.height}"` : '';

      const imgTag = `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}"${widthAttr}${heightAttr} loading="lazy" />`;

      if (caption) {
        return `<figure>${imgTag}<figcaption>${caption}</figcaption></figure>`;
      }
      return `<figure>${imgTag}</figure>`;
    }

    default:
      // Fallback for unknown element node: serialize its children if present
      if (node.children) {
        return serializeChildren(node.children);
      }
      return '';
  }
}

/**
 * Universal polymorphic Rich Text serializer.
 * Accepts:
 * - Lexical Root Object ({ root: { children: [...] } })
 * - Direct Lexical Node ({ type: 'paragraph', ... })
 * - Portable Text or Node Array ([ { type: 'paragraph', ... } ])
 * - Raw string / HTML
 */
export function serializeRichText(content: any, options: SerializerOptions = {}): string {
  if (!content) return '';

  if (typeof content === 'string') {
    return content;
  }

  // Lexical Root wrapper
  if (content.root && Array.isArray(content.root.children)) {
    return serializeLexicalNode(content.root, options);
  }

  // Array of nodes (e.g. Portable Text or child nodes)
  if (Array.isArray(content)) {
    return content.map((node) => serializeLexicalNode(node, options)).join('');
  }

  // Single AST Node
  if (typeof content === 'object' && content.type) {
    return serializeLexicalNode(content, options);
  }

  return '';
}
