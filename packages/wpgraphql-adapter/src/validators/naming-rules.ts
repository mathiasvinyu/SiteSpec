export function resolveCollisions(
  name: string,
  reservedSet: Set<string>,
  customPrefix = ''
): { resolvedName: string; wasCollided: boolean } {
  if (customPrefix) {
    return { resolvedName: `${customPrefix}${name}`, wasCollided: false };
  }
  if (reservedSet.has(name)) {
    return { resolvedName: `Site${name}`, wasCollided: true };
  }
  return { resolvedName: name, wasCollided: false };
}

