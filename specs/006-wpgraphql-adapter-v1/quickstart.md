# Quickstart Guide: WPGraphQL Adapter v1

This guide describes how to run and verify the WPGraphQL Adapter locally.

## Prerequisites

- Node.js >= 20.0.0
- pnpm / npm workspace with `@sitespec/core` and `packages/wpgraphql-adapter`

---

## 1. Local Package Build & Test

From the repository root:

```bash
# Run tests for wpgraphql-adapter
npm run test --workspace=packages/wpgraphql-adapter

# Or using vitest directly
npx vitest run packages/wpgraphql-adapter
```

---

## 2. Programmatic Usage Example

```typescript
import { compileWPGraphQLAdapter } from '@sitespec/wpgraphql-adapter';
import sampleSpec from './fixtures/golden-sitespec.json';

// Compile the WPGraphQL exposure configuration
const bundle = compileWPGraphQLAdapter(sampleSpec, {
  typePrefix: '',
  provenanceHeaders: true
});

console.log(`Generated ${bundle.files.length} artifacts:`);
for (const file of bundle.files) {
  console.log(`- ${file.path} (${file.content.length} bytes)`);
}

// Output files include:
// 1. inc/wpgraphql-schema.php (WordPress hook code)
// 2. manifest.json (Schema metadata for frontend tools)
```

---

## 3. Verification & Validation Steps

1. **Deterministic Output Check**:
   Running `compileWPGraphQLAdapter(spec)` twice with the exact same input specification must produce identical file hashes and file contents.

2. **PHP Syntax Validation**:
   Emitted `inc/wpgraphql-schema.php` can be verified for syntax correctness via:
   ```bash
   php -l dist/inc/wpgraphql-schema.php
   ```

3. **Manifest Inspection**:
   Inspect `manifest.json` to verify that all entities (e.g. `Service`, `Testimonial`, `TeamMember`), taxonomies, ACF fields, and relationships appear with predictable PascalCase type names and camelCase query fields.

