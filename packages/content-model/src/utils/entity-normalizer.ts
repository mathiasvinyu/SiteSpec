export function toSnakeCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s\W-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

export function sanitizeIdentifier(str: string): string {
  const snake = toSnakeCase(str);
  if (/^[0-9]/.test(snake)) {
    return `item_${snake}`;
  }
  return snake || 'item';
}

