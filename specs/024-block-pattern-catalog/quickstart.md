# Quickstart: Pattern Library & Block Catalog

## 1. Run Unit Tests
```bash
npx vitest run packages/pattern-library/tests/catalog.test.ts
```

## 2. Usage in Code
```typescript
import {
  getBlockCatalog,
  getBlockDefinition,
  getBlocksByCategory,
  getBlockSampleData,
} from '@sitespec/pattern-library';

// Query hero blocks
const heroBlocks = getBlocksByCategory('hero');

// Get sample data for a split hero
const sampleHero = getBlockSampleData('hero', 'split');
```
