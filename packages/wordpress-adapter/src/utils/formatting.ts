export function toSnakeCase(str: string): string {
  return str
    .trim()
    .replace(/([a-z\d])([A-Z])/g, '$1_$2')
    .replace(/[-\s]+/g, '_')
    .toLowerCase();
}

export function toKebabCase(str: string): string {
  return str
    .trim()
    .replace(/([a-z\d])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

export function toTitleCase(str: string): string {
  return str
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

export function singularize(str: string): string {
  const lower = str.toLowerCase();
  if (lower.endsWith('ies')) {
    return str.slice(0, -3) + 'y';
  }
  if (lower.endsWith('es') && (lower.endsWith('shes') || lower.endsWith('ches') || lower.endsWith('sses') || lower.endsWith('xes'))) {
    return str.slice(0, -2);
  }
  if (lower.endsWith('s') && !lower.endsWith('ss')) {
    return str.slice(0, -1);
  }
  return str;
}

export function pluralize(str: string): string {
  const lower = str.toLowerCase();
  if (lower.endsWith('y') && !['ay', 'ey', 'oy', 'uy'].some(v => lower.endsWith(v))) {
    return str.slice(0, -1) + 'ies';
  }
  if (lower.endsWith('s') || lower.endsWith('sh') || lower.endsWith('ch') || lower.endsWith('x') || lower.endsWith('z')) {
    return str + 'es';
  }
  return str + 's';
}

