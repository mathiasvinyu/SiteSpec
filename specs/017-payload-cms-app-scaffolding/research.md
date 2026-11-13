# Research: Full Payload CMS App Scaffolding & Seed Synchronization

**Feature**: `017-payload-cms-app-scaffolding`  
**Date**: 2026-11-13  
**Status**: Completed

---

## 1. Payload CMS 3.0 App Architecture

Payload 3.0 runs natively inside Next.js (App Router). A standalone Payload application structure consists of:

```text
cms/
├── .env.example
├── next.config.mjs
├── package.json
├── payload.config.ts
├── tsconfig.json
└── src/
    ├── collections/
    │   ├── Users.ts
    │   ├── Media.ts
    │   └── [CustomCollections].ts
    ├── app/
    │   └── (payload)/
    │       └── admin/
    │           └── [[...segments]]/
    │               └── page.tsx
    └── seed.ts
```

### Key Technical Findings:
1. **Database Adapter Selection**:
   - For local development, `@payloadcms/db-sqlite` eliminates any prerequisite to run PostgreSQL or Docker. A simple file path `file:./payload.db` works immediately.
   - For production, `@payloadcms/db-postgres` connects via `DATABASE_URI`.
   - The emitted `payload.config.ts` can conditionally select:
     ```typescript
     import { sqliteAdapter } from '@payloadcms/db-sqlite';
     import { postgresAdapter } from '@payloadcms/db-postgres';

     const isPostgres = process.env.DATABASE_URI?.startsWith('postgres');
     const db = isPostgres
       ? postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI! } })
       : sqliteAdapter({ client: { url: process.env.DATABASE_URI || 'file:./payload.db' } });
     ```

2. **CORS & CSRF Configuration**:
   - Payload REST and GraphQL endpoints require CORS settings to allow frontend requests:
     ```typescript
     cors: [process.env.FRONTEND_URL || 'http://localhost:4321', 'http://localhost:3000'],
     csrf: [process.env.FRONTEND_URL || 'http://localhost:4321', 'http://localhost:3000']
     ```

3. **Automated Seed Mechanism**:
   - Payload Local API (`getPayload({ config })`) allows direct programmatic record creation without HTTP overhead:
     ```typescript
     import { getPayload } from 'payload';
     import config from './payload.config';

     export async function seed() {
       const payload = await getPayload({ config });
       // Check if collection already has records; if empty, insert seed entries
       const existing = await payload.find({ collection: 'services', limit: 1 });
       if (existing.totalDocs === 0) {
         for (const record of mockRecords) {
           await payload.create({ collection: 'services', data: record });
         }
       }
     }
     ```
   - An `onInit` hook in `payload.config.ts` automatically runs this check when the server starts up, ensuring instant zero-empty-state behavior.

---

## 2. Decision Log

- **Decision 1**: Scaffold standard Payload 3.x with Next.js 15 App Router conventions.
- **Decision 2**: Include default `Users` collection with authentication enabled, and a default `Media` collection for uploads.
- **Decision 3**: Automatically inject the seed loader in `onInit` so the user does not need to run an extra manual CLI script before testing.

