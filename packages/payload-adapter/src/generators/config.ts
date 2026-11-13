/**
 * Central payload.config.ts generator for Payload CMS v3.
 */

export interface PayloadConfigOptions {
  collections: Array<{ slug: string; varName: string; importFile: string }>;
  enableSeeder?: boolean;
}

export function generatePayloadConfig(options: PayloadConfigOptions): string {
  const collectionImports = [
    `import { UsersCollection } from './src/collections/Users.js';`,
    `import { MediaCollection } from './src/collections/Media.js';`,
    ...options.collections.map(c => `import { ${c.varName} } from './src/collections/${c.importFile}.js';`)
  ].join('\n');

  const collectionList = [
    'UsersCollection',
    'MediaCollection',
    ...options.collections.map(c => c.varName)
  ].join(', ');

  const seedHook = options.enableSeeder
    ? `  onInit: async (payload: any) => {
    try {
      const { seedDatabase } = await import('./src/seed.js');
      await seedDatabase(payload);
    } catch (err: any) {
      payload.logger.error({ err }, 'Error running initial database seed');
    }
  },`
    : '';

  return `import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';

${collectionImports}

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const databaseUri = process.env.DATABASE_URI || 'file:./payload.db';
const isPostgres = databaseUri.startsWith('postgres');

export default buildConfig({
  admin: {
    user: UsersCollection.slug
  },
  collections: [${collectionList}],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'sitespec-payload-secret-replace-in-production',
  typescript: {
    outputFile: path.resolve(dirname, 'src/payload-types.ts')
  },
  db: isPostgres
    ? postgresAdapter({ pool: { connectionString: databaseUri } })
    : sqliteAdapter({ client: { url: databaseUri } }),
  cors: [process.env.FRONTEND_URL || 'http://localhost:4321', 'http://localhost:3000'],
  csrf: [process.env.FRONTEND_URL || 'http://localhost:4321', 'http://localhost:3000'],
${seedHook}
});
`;
}

