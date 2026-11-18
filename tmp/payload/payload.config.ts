import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';

import { UsersCollection } from './src/collections/Users';
import { MediaCollection } from './src/collections/Media';
import { PagesCollection } from './src/collections/Pages';
import { ServiceCollection } from './src/collections/service';
import { CaseStudyCollection } from './src/collections/case-study';
import { TeamMemberCollection } from './src/collections/team-member';
import { TestimonialCollection } from './src/collections/testimonial';
import { LocationCollection } from './src/collections/location';
import { SiteSettingsGlobal } from './src/globals/SiteSettings';
import { NavigationGlobal } from './src/globals/Navigation';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const databaseUri = process.env.DATABASE_URI || 'file:./payload.db';
const isPostgres = databaseUri.startsWith('postgres');

export default buildConfig({
  admin: {
    user: UsersCollection.slug,
    livePreview: {
      url: ({ data, collectionConfig }: any) => {
        const frontend = process.env.FRONTEND_URL || 'http://localhost:4321';
        const slug = data?.slug || '';
        if (collectionConfig.slug === 'pages') {
          return slug === 'home' ? frontend : `${frontend}/${slug}`;
        }
        return `${frontend}/${collectionConfig.slug}/${slug}`;
      },
      collections: ['service', 'case-study', 'team-member', 'testimonial', 'location'],
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1280, height: 800 }
      ]
    },
    meta: {
      titleSuffix: ' - Veridian Peak Advisory',
    },
    components: {
      graphics: {
        Logo: '@/app/(payload)/components/BrandLogo',
        Icon: '@/app/(payload)/components/BrandIcon',
      },
    },
  },
  collections: [UsersCollection, MediaCollection, PagesCollection, ServiceCollection, CaseStudyCollection, TeamMemberCollection, TestimonialCollection, LocationCollection],
  globals: [SiteSettingsGlobal, NavigationGlobal],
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
  onInit: async (payload: any) => {
    try {
      const { seedDatabase } = await import('./src/seed');
      await seedDatabase(payload);
    } catch (err: any) {
      payload.logger.error({ err }, 'Error running initial database seed');
    }
  },
});
