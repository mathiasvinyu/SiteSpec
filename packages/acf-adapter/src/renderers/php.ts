import type { AcfJsonFieldGroup, AcfJsonField } from '../types/acf.js';
import type { RenderedFile } from './json.js';

function phpSerializeValue(value: unknown, indent = '    '): string {
  if (value === null || value === undefined) {
    return 'null';
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  if (typeof value === 'number') {
    return String(value);
  }
  if (typeof value === 'string') {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const lines = value.map((item) => `${indent}    ${phpSerializeValue(item, indent + '    ')},`);
    return `[\n${lines.join('\n')}\n${indent}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value);
    if (entries.length === 0) return '[]';
    const lines = entries.map(([k, v]) => {
      const keyStr = `'${k.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
      return `${indent}    ${keyStr} => ${phpSerializeValue(v, indent + '    ')},`;
    });
    return `[\n${lines.join('\n')}\n${indent}]`;
  }
  return 'null';
}

export function renderAcfPhp(fieldGroups: AcfJsonFieldGroup[]): RenderedFile[] {
  const header = `<?php
/**
 * DO NOT EDIT DIRECTLY.
 * Generated deterministically by @sitespec/acf-adapter from SiteSpec.
 * Any manual changes made to this file or within WordPress Admin will be overwritten on regeneration.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('acf/init', function () {
    if (!function_exists('acf_add_local_field_group')) {
        return;
    }
`;

  const groupRegistrations = fieldGroups.map((group) => {
    const serialized = phpSerializeValue(group, '    ');
    return `    acf_add_local_field_group(${serialized});`;
  }).join('\n\n');

  const footer = `\n});\n`;

  const content = `${header}\n${groupRegistrations}${footer}`;

  return [
    {
      path: 'includes/acf-fields.php',
      content,
      format: 'php',
    },
  ];
}

