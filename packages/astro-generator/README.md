# @sitespec/astro-generator

Deterministic Astro project generator for SiteSpec v1.

## Overview

`@sitespec/astro-generator` transforms a validated SiteSpec v1 document into a complete, build-ready brochure Astro website.

- **Deterministic**: 100% reproducible byte-for-byte generation from the canonical specification.
- **Approved Component Registry**: Uses pre-authored, accessible Astro components (`Hero`, `FeatureGrid`, `SplitContent`, `Stats`, `Testimonials`, `FAQ`, `CTA`, `ContactForm`, `RichText`). AI does not invent or hallucinate component code.
- **Design Tokens to CSS**: Translates SiteSpec `designSystem` tokens directly into standard CSS custom properties.
- **Safe Synchronization**: Manifest-tracked regeneration that cleanly purges orphaned routes when pages are deleted from the specification.

## Usage

### Programmatic API

```typescript
import { generateAstroSite } from '@sitespec/astro-generator';
import type { SiteSpec } from '@sitespec/core';

const result = await generateAstroSite(spec, {
  outDir: './dist/my-astro-site',
  projectName: 'my-astro-site'
});

console.log(`Generated ${result.routesGenerated.length} routes in ${result.durationMs}ms`);
```

### CLI

```bash
# Generate Astro site from specification
sitespec generate examples/veridian-peak-advisory.sitespec.yaml --target astro --out-dir ./dist/generated-site

# Build the generated static site
cd ./dist/generated-site
npm install
npm run build
```

