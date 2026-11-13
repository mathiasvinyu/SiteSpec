# Quickstart: Headless Payload CMS Client in Generated Astro Sites

## 1. Overview

When generating a website from a SiteSpec file using `@sitespec/astro-generator` with `cms: 'payload'`, the generated Astro site includes a zero-dependency Payload REST client in `src/lib/payload-client.ts`.

---

## 2. Configuration (`.env`)

In the root of the generated Astro project, configure your Payload CMS endpoint:

```bash
# Point to your local or hosted Payload CMS v3 server
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000

# Optional API key for draft preview and protected collections
PAYLOAD_API_KEY=your-payload-api-key
```

---

## 3. Querying Collections in Astro Pages

```astro
---
import { payloadClient } from '../lib/payload-client';

// Fetch all entries in a collection
const services = await payloadClient.find('services', {
  limit: 10,
  sort: '-createdAt'
});

// Fetch a single record by slug
const post = await payloadClient.findBySlug('posts', 'real-time-cloud-telemetry');
---

<h1>{post ? post.title : 'Service Overview'}</h1>
```

---

## 4. Offline / SSG Fallback

If `PAYLOAD_PUBLIC_SERVER_URL` is omitted, offline, or times out, the client automatically falls back to deterministic data from `src/data/mock-content.json`. Static site builds (`astro build`) will always succeed.

