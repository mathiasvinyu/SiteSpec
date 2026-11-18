/**
 * Template for CMSImage.astro.
 * Resolves Payload CMS Media relationships or raw URL strings into responsive images.
 */

export function generateCMSImageTemplate(): string {
  return `---
interface MediaDoc {
  url?: string;
  alt?: string;
  width?: number;
  height?: number;
  mimeType?: string;
  filesize?: number;
  sizes?: Record<string, { url?: string; width?: number; height?: number }>;
}

interface Props {
  media?: MediaDoc | string | null;
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  class?: string;
  style?: string;
}

const {
  media,
  src: rawSrc,
  alt: rawAlt,
  width: rawWidth,
  height: rawHeight,
  priority = false,
  class: className = '',
  style: customStyle = ''
} = Astro.props;

// Normalization
let resolvedSrc = '';
let resolvedAlt = rawAlt || '';
let width = rawWidth;
let height = rawHeight;

const cmsBase = import.meta.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000';

if (typeof media === 'string') {
  resolvedSrc = media;
} else if (media && typeof media === 'object') {
  resolvedSrc = media.url || '';
  resolvedAlt = rawAlt || media.alt || '';
  width = width || media.width;
  height = height || media.height;
} else if (rawSrc) {
  resolvedSrc = rawSrc;
}

// Prepend CMS base if relative /media path
if (resolvedSrc && resolvedSrc.startsWith('/media') && !resolvedSrc.startsWith('http')) {
  resolvedSrc = \`\${cmsBase}\${resolvedSrc}\`;
}

const aspectRatio = width && height ? \`\${width} / \${height}\` : undefined;
---

{resolvedSrc ? (
  <img
    src={resolvedSrc}
    alt={resolvedAlt}
    width={width}
    height={height}
    loading={priority ? 'eager' : 'lazy'}
    decoding="async"
    class={className}
    style={\`\${aspectRatio ? \`aspect-ratio: \${aspectRatio};\` : ''} object-fit: cover; \${customStyle}\`}
  />
) : null}
`;
}
