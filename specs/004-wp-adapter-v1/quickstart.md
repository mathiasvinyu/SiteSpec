# Quickstart & Validation Guide: WordPress Adapter v1

**Feature**: `specs/004-wp-adapter-v1`  
**Purpose**: Runnable verification scenarios demonstrating deterministic compilation from SiteSpec to the Intermediate WordPress Model and emitted WordPress artifacts.

---

## 1. Prerequisites

- Node.js >= 20.0.0
- Repository packages installed (`npm install` from root)
- Built `@sitespec/core` (`npm run build`)

---

## 2. Programmatic Usage Scenario

```typescript
import { readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { validateSiteSpec } from '@sitespec/core';
import {
  compileWordPressModel,
  renderWordPressPlugin,
  compileWordPressAdapter
} from '@sitespec/wordpress-adapter';

// 1. Load and validate SiteSpec
const specYaml = readFileSync('examples/veridian-peak-advisory.sitespec.yaml', 'utf8');
const rawSpec = parseYaml(specYaml);
const validation = validateSiteSpec(rawSpec);
if (!validation.success) {
  throw new Error(`Validation failed: ${JSON.stringify(validation.errors)}`);
}

// 2. Stage 1: Compile to Intermediate WordPress Model (WP-IR)
const wpModel = compileWordPressModel(validation.data);
console.log(`Generated ${wpModel.postTypes.length} CPTs and ${wpModel.taxonomies.length} Taxonomies.`);

// 3. Stage 2: Render to WordPress Plugin Bundle
const bundle = renderWordPressPlugin(wpModel);
console.log(`Emitted ${bundle.files.length} files into ${bundle.manifest.specId}`);
```

---

## 3. End-to-End Verification Scenarios

### Scenario A: Deterministic Output Verification
```bash
# Run adapter test suite to verify byte-for-byte reproducibility
npm test -- packages/wordpress-adapter
```
**Expected Outcome**: 
- All unit tests pass.
- Emitted test fixtures match golden snapshot files byte-for-byte.

### Scenario B: PHP Syntax Validation (Linting)
```bash
# Verify that all emitted PHP registration code is syntactically valid PHP
for file in dist/wordpress-output/**/*.php; do
  php -l "$file"
done
```
**Expected Outcome**:
- `No syntax errors detected in [file]` for all generated PHP files.

### Scenario C: REST API & Headless Verification
- Inspect emitted `manifest.json` and ensure all post types, taxonomies, and registered settings declare `show_in_rest: true`.
- Confirm relationships use native post-meta with typed REST schema bindings.

