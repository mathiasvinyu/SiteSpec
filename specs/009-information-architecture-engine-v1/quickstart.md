# Quickstart & Verification Guide: Information Architecture Engine v1

## 1. Prerequisites

- Node.js 20+ installed
- pnpm or npm installed in repository root
- An approved `BusinessProfile` fixture (e.g. from `packages/business-discovery/fixtures/` or synthetic test fixtures)

## 2. Validation Scenarios

### Scenario A: Deterministic Blueprint Generation from Business Profile

Run the Information Architecture synthesis against a benchmark business profile (e.g., Professional Services / Legal / Medical).

```typescript
import { readFileSync } from 'node:fs';
import { InformationArchitectureEngine } from '@sitespec/information-architecture';
import { BlueprintValidator } from '@sitespec/architecture-blueprint';

// 1. Load an approved BusinessProfile fixture
const profileJson = JSON.parse(
  readFileSync('./fixtures/business-profiles/dental-clinic-approved.json', 'utf-8')
);

// 2. Initialize the IA Engine
const engine = new InformationArchitectureEngine();

// 3. Generate the Architecture Blueprint
const blueprint = await engine.generateBlueprint(profileJson);

console.log(`Synthesized ${blueprint.pages.length} pages:`);
blueprint.pages.forEach(p => console.log(` - [${p.archetype.padEnd(16)}] ${p.path} (${p.title})`));

console.log(`\nPrimary Navigation:`);
blueprint.navigation.primary.items.forEach(item => {
  console.log(` - ${item.label} -> ${item.targetPageId ?? item.externalUrl} (${item.style})`);
  item.children?.forEach(child => console.log(`    ↳ ${child.label} -> ${child.targetPageId}`));
});

// 4. Validate Blueprint Integrity
const validator = new BlueprintValidator();
const report = validator.validate(blueprint);

if (!report.isValid) {
  console.error('Validation failed with errors:', report.errors);
  process.exit(1);
}

console.log('✅ Blueprint successfully generated and validated!');
```

### Scenario B: Human Review & Mutation Workflow

Verify that human architects can customize the blueprint, preserve integrity, and approve the output.

```typescript
import { BlueprintReviewService } from '@sitespec/information-architecture';

const reviewService = new BlueprintReviewService();

// 1. Rename a navigation label or add custom section
const modifiedBlueprint = reviewService.mutateBlueprint(blueprint, {
  type: 'UPDATE_NAVIGATION_ITEM',
  menuId: 'primary',
  itemId: 'nav_contact',
  updates: { label: 'Get In Touch' }
});

// 2. Formally approve the blueprint
const approvedBlueprint = reviewService.approveBlueprint(modifiedBlueprint, {
  approvedBy: 'ux-architect@company.com',
  approvalNotes: 'Reviewed site map and conversion funnels. Ready for content modeling.'
});

console.log(`Status: ${approvedBlueprint.metadata.status}`); // "approved"
console.log(`Approved by: ${approvedBlueprint.metadata.approval?.approvedBy}`);
```

### Scenario C: Automated Regression & Industry Scenario Tests

Run all unit and golden snapshot tests across packages:

```bash
# Run tests for architecture-blueprint schemas and validation
npm --prefix packages/architecture-blueprint test

# Run tests for information-architecture synthesis engine
npm --prefix packages/information-architecture test
```

Expected outcomes:
- 100% test pass rate across 7 industry scenarios.
- 0 circular journeys or dangling route references.
- Primary navigation adheres to the $\le 7$ item limit.

