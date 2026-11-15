/**
 * Central payload.config.ts generator for Payload CMS v3.
 */

export interface PayloadConfigOptions {
  collections: Array<{ slug: string; varName: string; importFile: string }>;
  globals?: Array<{ slug: string; varName: string; importFile: string }>;
  enableSeeder?: boolean;
  brandName?: string;
}

export function generatePayloadConfig(options: PayloadConfigOptions): string {
  const collectionImports = [
    `import { UsersCollection } from './src/collections/Users';`,
    `import { MediaCollection } from './src/collections/Media';`,
    ...options.collections.map(c => `import { ${c.varName} } from './src/collections/${c.importFile}';`),
    ...(options.globals || []).map(g => `import { ${g.varName} } from './src/globals/${g.importFile}';`)
  ].join('\n');

  const collectionList = [
    'UsersCollection',
    'MediaCollection',
    ...options.collections.map(c => c.varName)
  ].join(', ');

  const globalsList = (options.globals || []).map(g => g.varName).join(', ');
  const globalsSnippet = globalsList ? `  globals: [${globalsList}],\n` : '';

  const seedHook = options.enableSeeder
    ? `  onInit: async (payload: any) => {
    try {
      const { seedDatabase } = await import('./src/seed');
      await seedDatabase(payload);
    } catch (err: any) {
      payload.logger.error({ err }, 'Error running initial database seed');
    }
  },`
    : '';

  const siteTitle = options.brandName ? ` - ${options.brandName}` : ' - SiteSpec';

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
    user: UsersCollection.slug,
    meta: {
      titleSuffix: '${siteTitle}',
    },
    components: {
      graphics: {
        Logo: '@/app/(payload)/components/BrandLogo',
        Icon: '@/app/(payload)/components/BrandIcon',
      },
    },
  },
  collections: [${collectionList}],
${globalsSnippet}  editor: lexicalEditor(),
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

