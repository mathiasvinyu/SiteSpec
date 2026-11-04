# Quickstart & Integration Guide: Adapter Ecosystem Expansion v1

## Overview

The Adapter Ecosystem Expansion introduces a unified framework allowing any frontend framework, CMS engine, or hosting platform to act as an implementation adapter consuming canonical SiteSpec specifications.

---

## 1. Querying Available Adapters & Capabilities via CLI

```bash
# List all registered adapters across categories
sitespec adapters list

# Inspect an adapter and its declared capabilities
sitespec adapters inspect nextjs
sitespec adapters inspect sanity
sitespec adapters inspect vercel
```

---

## 2. Generating Across Target Ecosystems

```bash
# Generate with Astro (Baseline) or Next.js using the SAME SiteSpec
sitespec generate --target astro --out ./dist-astro
sitespec generate --target nextjs --out ./dist-nextjs

# Generate CMS Schemas (WordPress, Sanity, or Payload)
sitespec generate --cms wordpress --out ./dist-wp
sitespec generate --cms sanity --out ./dist-sanity
sitespec generate --cms payload --out ./dist-payload

# Coordinated Generation
sitespec generate --target nextjs --cms sanity --out ./dist-app
```

---

## 3. Deploying via Standard Deployment Adapters

```bash
# Deploy to Cloudflare, Vercel, or Netlify
sitespec deploy --provider cloudflare --env production
sitespec deploy --provider vercel --env preview
sitespec deploy --provider netlify --env production
```

---

## 4. Programmatic API Usage

```typescript
import { AdapterRegistry } from '@sitespec/adapter-registry';
import { NextJsFrontendAdapter } from '@sitespec/nextjs-adapter';
import { SanityCMSAdapter } from '@sitespec/sanity-adapter';
import { VercelDeploymentAdapter } from '@sitespec/vercel-adapter';
import { CompatibilityEngine } from '@sitespec/adapter-validation';

// 1. Resolve registry
const registry = new AdapterRegistry();
registry.register(new NextJsFrontendAdapter());
registry.register(new SanityCMSAdapter());
registry.register(new VercelDeploymentAdapter());

// 2. Pre-flight compatibility report
const engine = new CompatibilityEngine(registry);
const report = await engine.inspectCompatibility(siteSpec, {
  frontendId: 'nextjs',
  cmsId: 'sanity',
  deploymentId: 'vercel'
});

if (!report.isCompatible) {
  console.error('Cannot proceed with generation:', report.errors);
  process.exit(1);
}

// 3. Deterministic generation
const frontendAdapter = registry.getFrontend('nextjs');
const result = await frontendAdapter.generate(siteSpec, {
  outDir: './output/next-site'
});
console.log(`Generated ${result.routesGenerated.length} routes in Next.js`);
```

