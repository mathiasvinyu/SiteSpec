export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function constructPath(parentPath: string | undefined, slug: string): string {
  if (!parentPath || parentPath === '/') {
    return slug ? `/${slug}` : '/';
  }
  const cleanParent = parentPath.endsWith('/') ? parentPath.slice(0, -1) : parentPath;
  return `${cleanParent}/${slug}`;
}

