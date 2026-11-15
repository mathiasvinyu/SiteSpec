/**
 * Generates src/lib/cms-client.ts for Astro applications.
 * Provides resilient, timeout-guarded fetching with graceful static fallback.
 */

export function generateCmsClient(): string {
  return `/**
 * Resilient SiteSpec CMS API Client for Astro.
 * Queries live CMS endpoints with timeout and graceful offline fallback.
 */

const CMS_URL = import.meta.env.CMS_URL || process.env.CMS_URL || 'http://localhost:3000';
const DEFAULT_TIMEOUT_MS = 2000;

export interface CmsResponse<T> {
  docs: T[];
  totalDocs?: number;
}

export async function getCmsCollection<T = any>(
  collectionSlug: string,
  fallbackData: T[] = []
): Promise<T[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    const url = \`\${CMS_URL}/api/\${collectionSlug}?limit=100\`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return fallbackData;
    }

    const data: CmsResponse<T> = await res.json();
    return data?.docs && data.docs.length > 0 ? data.docs : fallbackData;
  } catch {
    // Graceful offline fallback
    return fallbackData;
  }
}

export async function getCmsGlobal<T = any>(
  globalSlug: string,
  fallbackData: T
): Promise<T> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    const url = \`\${CMS_URL}/api/globals/\${globalSlug}\`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return fallbackData;
    }

    const data = await res.json();
    return data || fallbackData;
  } catch {
    // Graceful offline fallback
    return fallbackData;
  }
}
`;
}
