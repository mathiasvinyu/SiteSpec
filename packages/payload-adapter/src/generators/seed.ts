/**
 * Generator for src/seed.ts.
 * Implements an automated database seeder using Payload's Local API.
 */

export function generateSeedScript(mockData: Record<string, any[]>): string {
  const seedEntriesJson = JSON.stringify(mockData, null, 2);

  return `import type { Payload } from 'payload';

export const SEED_DATA: Record<string, any[]> = ${seedEntriesJson};

export async function seedDatabase(payload: Payload): Promise<void> {
  payload.logger.info('Checking for initial database seed data...');

  for (const [collectionSlug, records] of Object.entries(SEED_DATA)) {
    try {
      // Check if collection already has documents
      const existing = await (payload as any).find({
        collection: collectionSlug,
        limit: 1
      });

      if (existing.totalDocs === 0 && Array.isArray(records)) {
        payload.logger.info(\`Seeding collection "\${collectionSlug}" with \${records.length} records...\`);
        for (const item of records) {
          const payloadData = item.data ? { ...item.data, slug: item.slug || item.data.slug } : item;
          await (payload as any).create({
            collection: collectionSlug,
            data: payloadData
          });
        }
        payload.logger.info(\`Successfully seeded "\${collectionSlug}".\`);
      }
    } catch (err) {
      payload.logger.warn({ err }, \`Could not seed collection "\${collectionSlug}"\`);
    }
  }
}
`;
}

