# Quickstart Guide: Content Model Engine v1

This guide documents the procedures for testing, running, and verifying the Content Model Engine v1 locally.

---

## 1. Prerequisites

- Node.js 20+ installed
- Repository dependencies installed (`npm install`)
- Valid test fixtures available:
  - `BusinessProfile` fixture: `packages/business-discovery/fixtures/` or synthetic test fixtures.
  - `ArchitectureBlueprint` fixture: `packages/architecture-blueprint/fixtures/` or synthetic test fixtures.

---

## 2. Running Unit & Integration Tests

Run tests across the two content modeling packages:

```bash
# Run tests for canonical model & validation
npm test --workspace=packages/content-blueprint

# Run tests for planning engine & review workflow
npm test --workspace=packages/content-model

# Run all workspace tests with coverage
npm test -- --coverage
```

---

## 3. End-to-End Execution Scenario (TypeScript Example)

To test the end-to-end transformation in code or a node script:

```typescript
import { ContentModelEngine } from '@sitespec/content-model';
import { ContentBlueprintValidator } from '@sitespec/content-blueprint';
import sampleProfile from './fixtures/sample-business-profile.json';
import sampleArchitecture from './fixtures/sample-architecture-blueprint.json';

async function run() {
  console.log('Initializing Content Model Engine v1...');
  const engine = new ContentModelEngine();
  const validator = new ContentBlueprintValidator();

  // 1. Generate Content Model Blueprint
  const blueprint = await engine.generate(sampleProfile, sampleArchitecture);

  console.log(`Generated ${blueprint.entities.length} entities.`);
  console.log(`Generated ${blueprint.relationships.length} relationships.`);
  console.log(`Generated ${blueprint.taxonomies.length} taxonomies.`);

  // 2. Validate
  const validationResult = validator.validate(blueprint);
  if (!validationResult.isValid) {
    console.error('Validation failed:', validationResult.errors);
    process.exit(1);
  }

  console.log('Content Model Blueprint is 100% valid!');
  console.log('Status:', blueprint.status); // 'draft'
}

run();
```

---

## 4. Verification Scenarios & Expected Outcomes

### Scenario A: Professional Services (Legal / Consulting)
- **Input**: BusinessProfile with corporate legal services, partner bios, client quotes; ArchitectureBlueprint with service detail pages, team directory, and case studies.
- **Expected Entities**: `Service`, `TeamMember`, `Testimonial`, `CaseStudy`, `FAQ`.
- **Expected Relationships**:
  - `Service` -> `TeamMember` (`N:M`)
  - `Service` -> `Testimonial` (`1:N`)
  - `CaseStudy` -> `Service` (`N:1`)
- **Expected Taxonomies**: `PracticeArea` (hierarchical), `Industry` (flat).

### Scenario B: Multi-Location Healthcare Practice
- **Input**: Medical clinic with multiple branches, specialist doctors, treatment services.
- **Expected Entities**: `Service`, `Doctor`, `Location`, `PatientStory`, `FAQ`.
- **Expected Relationships**:
  - `Location` -> `Service` (`N:M`)
  - `Location` -> `Doctor` (`1:N`)
- **Expected Global Settings**: Phone numbers per clinic, emergency hours, address objects.

### Scenario C: Negative Leakage Linting
- **Test**: Run grep/regex check over emitted `ContentModelBlueprint` JSON:
  - Ensure zero occurrences of: `post_type`, `wp_`, `acf`, `field_`, `group_`, `graphql`, `astro`, `react`.
- **Result**: PASS (0 occurrences).

