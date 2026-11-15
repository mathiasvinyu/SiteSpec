# Quickstart: Testing Studio Visual Builder & Block Renderer

## 1. Unit Tests
Run the block renderer and schema synchronization tests:
```bash
npx vitest run packages/astro-generator/tests/block-renderer.test.ts
```

## 2. Full Workspace Verification
```bash
pnpm test
```

## 3. Usage Example in Astro Pages
```astro
---
import BlockRenderer from '../components/BlockRenderer.astro';
import { getPageBySlug } from '../lib/cms-client';

const page = await getPageBySlug(Astro.params.slug || 'home');
---

<main>
  <BlockRenderer blocks={page.layout} />
</main>
```
