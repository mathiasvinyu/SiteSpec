/**
 * Detection of unfinished `TODO` placeholder text in a specification. Shared by the generation gate
 * and the visualizer so that "ready" means the same thing everywhere.
 */
const PLACEHOLDER = /(^|\W)TODO\b/;

export function isPlaceholder(value: string): boolean {
  return PLACEHOLDER.test(value);
}

/** Collects the path of every string value that still holds a TODO placeholder. */
export function findPlaceholders(node: unknown, path = "$", out: string[] = []): string[] {
  if (typeof node === "string") {
    if (isPlaceholder(node)) out.push(path);
  } else if (Array.isArray(node)) {
    node.forEach((item, i) => findPlaceholders(item, `${path}[${i}]`, out));
  } else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      findPlaceholders(value, `${path}.${key}`, out);
    }
  }
  return out;
}

export interface StringTally {
  /** Number of string values found. */
  strings: number;
  /** How many of them are still placeholders. */
  placeholders: number;
}

/** Counts the strings in a section and how many are placeholders, to score how finished it is. */
export function tallyStrings(node: unknown): StringTally {
  const tally: StringTally = { strings: 0, placeholders: 0 };
  const walk = (n: unknown): void => {
    if (typeof n === "string") {
      tally.strings += 1;
      if (isPlaceholder(n)) tally.placeholders += 1;
    } else if (Array.isArray(n)) {
      n.forEach(walk);
    } else if (n && typeof n === "object") {
      Object.values(n as Record<string, unknown>).forEach(walk);
    }
  };
  walk(node);
  return tally;
}
