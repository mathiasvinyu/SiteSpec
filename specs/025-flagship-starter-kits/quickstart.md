# Quickstart: Starter Kits & Pre-Assembled Blueprints

## 1. Run Tests
```bash
npx vitest run packages/pattern-library/tests/kits.test.ts
```

## 2. Code Usage
```typescript
import { listStarterKits, getStarterKit } from '@sitespec/pattern-library';

// List available kits
const kits = listStarterKits();
console.log(kits); // [{ id: 'b2b-saas', ... }, { id: 'professional-services', ... }]

// Retrieve a full kit
const saasKit = getStarterKit('b2b-saas');
console.log(saasKit?.pages); // Homepage, Features, Pricing, About
```
