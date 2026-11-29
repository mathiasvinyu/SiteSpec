/**
 * Replaces only the value of `metadata.contentHash` in the raw YAML or JSON text.
 *
 * `sitespec hash --write` used to parse and re-serialize the whole file, which alphabetized every key and
 * deleted every comment. Editing the one value in place keeps the author's structure, ordering and comments.
 *
 * Returns null when the file has no recognizable `contentHash: sha256:<hex>` entry, so the caller can decide
 * how to fall back.
 */
export function stampContentHash(raw: string, digest: string): string | null {
  const pattern = /(contentHash"?\s*:\s*)(["']?)sha256:[0-9a-fA-F]+\2/;
  if (!pattern.test(raw)) return null;
  return raw.replace(pattern, (_m, prefix: string, quote: string) => `${prefix}${quote}${digest}${quote}`);
}
