import type { AcfJsonFieldGroup } from '../types/acf.js';

export interface RenderedFile {
  path: string;
  content: string;
  format: 'json' | 'php';
}

export function renderAcfJson(fieldGroups: AcfJsonFieldGroup[]): RenderedFile[] {
  return fieldGroups.map((group) => ({
    path: `acf-json/${group.key}.json`,
    content: JSON.stringify(group, null, 2) + '\n',
    format: 'json',
  }));
}

