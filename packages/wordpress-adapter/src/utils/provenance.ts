import { createHash } from 'node:crypto';
import type { ProvenanceMetadata } from '../types.js';

export function computeSha256(content: string | object): string {
  const serialized = typeof content === 'string' ? content : JSON.stringify(content);
  return createHash('sha256').update(serialized).digest('hex');
}

export function createProvenanceMetadata(
  specId: string,
  specVersion: string,
  specContent: string | object,
  adapterVersion: string = '1.0.0'
): ProvenanceMetadata {
  return {
    generator: '@sitespec/wordpress-adapter',
    generatorVersion: adapterVersion,
    specId,
    specVersion,
    specHash: computeSha256(specContent),
    generatedAt: new Date().toISOString(),
    warningNotice: 'DO NOT EDIT DIRECTLY. This file is deterministically compiled from SiteSpec. Manual changes will be overwritten upon regeneration.'
  };
}

export function formatPhpHeader(provenance: ProvenanceMetadata, title: string = 'SiteSpec WordPress Adapter Registration'): string {
  return `<?php
/**
 * ${title}
 *
 * Generator: ${provenance.generator} v${provenance.generatorVersion}
 * Spec ID: ${provenance.specId}
 * Spec Hash: ${provenance.specHash}
 * Generated: ${provenance.generatedAt}
 *
 * ${provenance.warningNotice}
 */

declare(strict_types=1);

if (!defined('ABSPATH')) {
    exit;
}
`;
}

