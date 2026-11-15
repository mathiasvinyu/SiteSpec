# Research: Full CMS Content Binding & Dynamic Data Hydration

## 1. Payload CMS 3.x Globals Architecture
Payload 3.x supports **Globals** for singleton data models (e.g. Header, Footer, SiteSettings).
- Config format:
  ```ts
  import type { GlobalConfig } from 'payload';

  export const SiteSettingsGlobal: GlobalConfig = {
    slug: 'site-settings',
    access: { read: () => true },
    fields: [
      { name: 'businessName', type: 'text', required: true },
      { name: 'contactEmail', type: 'email' },
      { name: 'phone', type: 'text' },
      { name: 'address', type: 'textarea' },
    ],
  };
  ```
- Registered in `payload.config.ts`:
  ```ts
  globals: [SiteSettingsGlobal, NavigationGlobal]
  ```
- Exposed via REST endpoints:
  - `GET /api/globals/site-settings`
  - `GET /api/globals/navigation`

## 2. Astro Frontend CMS Data Querying
In Astro SSG (Static Site Generation), page components run at build time on Node.js:
- A custom `src/lib/cms-client.ts` can use native `fetch()`:
  ```ts
  const CMS_BASE_URL = import.meta.env.CMS_URL || 'http://localhost:3000';

  export async function getCmsCollection<T>(slug: string, fallback: T[] = []): Promise<T[]> {
    try {
      const res = await fetch(`${CMS_BASE_URL}/api/${slug}?limit=100`, {
        signal: AbortSignal.timeout(2000),
      });
      if (!res.ok) return fallback;
      const json = await res.json();
      return json.docs || fallback;
    } catch {
      return fallback;
    }
  }
  ```
- This guarantees:
  1. If Payload is running locally on port 3000, Astro pulls fresh data.
  2. If Payload is stopped or building in CI without a database, Astro seamlessly builds using static fallback seed data.

## 3. Dynamic Routing in Astro
For any routable collection (e.g. `service`, `case-study`):
- Emitted file: `src/pages/services/[slug].astro`
- Implementation:
  ```astro
  ---
  import Layout from '../../layouts/DefaultLayout.astro';
  import { getCmsCollection } from '../../lib/cms-client';
  import fallbackServices from '../../data/services.json';

  export async function getStaticPaths() {
    const services = await getCmsCollection('service', fallbackServices);
    return services.map((service) => ({
      params: { slug: service.slug },
      props: { service },
    }));
  }

  const { service } = Astro.props;
  ---
  <Layout title={service.title}>
    <article class="prose max-w-4xl mx-auto py-16">
      <h1>{service.title}</h1>
      <p class="lead">{service.shortSummary}</p>
      ...
    </article>
  </Layout>
  ```
