# Quickstart Guide: SiteSpec Generator v1

**Feature**: SiteSpec Generator v1  
**Date**: 2026-10-31  

This guide provides runnable instructions to verify and execute SiteSpec Generator v1 from planning blueprints to an approved canonical SiteSpec.

---

## 1. Prerequisites

Ensure dependencies across the monorepo workspace are installed and built:
```bash
npm install
npm run build --filter=@sitespec/sitespec-assembly --filter=@sitespec/sitespec-generator
```

---

## 2. Ingesting & Assembling Blueprints

### Programmatic Usage

```typescript
import { SiteSpecAssembler } from '@sitespec/sitespec-assembly';
import { loadBundleFromDirectory } from '@sitespec/sitespec-generator';

// 1. Load the four approved blueprints
const bundle = await loadBundleFromDirectory('./blueprints/corporate-services');

// 2. Perform cross-blueprint validation
const assembler = new SiteSpecAssembler();
const validation = assembler.validateBundle(bundle);

if (!validation.valid) {
  console.error('Cross-blueprint validation failed:', validation.diagnostics);
  process.exit(1);
}

// 3. Assemble candidate SiteSpec
const result = assembler.assemble(bundle, { targetStatus: 'candidate' });

console.log('SiteSpec generated successfully!');
console.log(`Pages: ${result.report.pageCount}, Entities: ${result.report.entityCount}`);
console.log(`Content Hash: ${result.contentHash}`);
```

### CLI Usage

```bash
# Generate candidate SiteSpec from blueprint directory
sitespec-gen generate --input-dir ./blueprints/corporate-services --out ./sitespec.json

# Review and approve candidate SiteSpec
sitespec-gen approve ./sitespec.json --approver "Jane Doe <jane@example.com>"
```

---

## 3. Running Test Suites

Execute the comprehensive test suites covering unit mapping, cross-validation, and industry scenario end-to-end runs:

```bash
# Run all tests for sitespec-assembly and sitespec-generator
npm test --filter=@sitespec/sitespec-assembly
npm test --filter=@sitespec/sitespec-generator
```

---

## 4. Downstream Compilation Verification

Verify that the synthesized SiteSpec passes downstream verification:

```bash
# Validate generated SiteSpec using the official validator
npx @sitespec/validator ./sitespec.json
```
