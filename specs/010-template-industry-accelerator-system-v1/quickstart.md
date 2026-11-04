# Quickstart: Template & Industry Accelerator System v1

This guide demonstrates how to discover, recommend, author, register, and apply industry accelerators in SiteSpec projects using the CLI and programmatically.

---

## 1. CLI Commands Quick Reference

### List Available Accelerators
```bash
npx sitespec accelerators list
# Filter by scope or industry:
npx sitespec accelerators list --industry veterinary
npx sitespec accelerators list --scope core
```

### Inspect an Accelerator
```bash
npx sitespec accelerators inspect core:veterinary-clinic
```

### Recommend an Accelerator for a Business Profile
```bash
npx sitespec accelerators recommend \
  --company "Paws & Whiskers Animal Hospital" \
  --industry "veterinary" \
  --goals "Increase pet wellness plan signups, 24/7 emergency consult booking"
```

### Apply an Accelerator to Initialize a Project
```bash
npx sitespec accelerators apply core:veterinary-clinic \
  --project-id "paws-hospital" \
  --company "Paws & Whiskers" \
  --out-dir "./projects/paws-hospital"
```

### Validate a Custom Accelerator
```bash
npx sitespec accelerators validate ./my-accelerators/agency-accelerator.json
```

---

## 2. Programmatic Usage Scenario

```typescript
import { FileSystemAcceleratorRegistry } from '@sitespec/accelerator-registry';
import { AcceleratorApplicationEngine } from '@sitespec/accelerator-engine';
import { RecommendationEngine } from '@sitespec/accelerator-recommendation';

// 1. Initialize Registry & Engine
const registry = new FileSystemAcceleratorRegistry();
await registry.loadBuiltins();

// 2. Recommend an Accelerator based on a business description
const recommender = new RecommendationEngine();
const recommendations = await recommender.recommend({
  companyName: "Metro Legal Partners",
  industry: "legal",
  description: "Boutique corporate litigation and IP law firm in Chicago",
  primaryGoals: ["Client inquiries", "Attorney bios & thought leadership", "Case study showcase"]
}, await registry.list());

console.log("Top Recommendation:", recommendations[0].acceleratorId, "Confidence:", recommendations[0].confidence);

// 3. Resolve Selected Accelerator
const legalAccelerator = await registry.resolve(recommendations[0].acceleratorId);

// 4. Apply & Compose with Company Preferences
const engine = new AcceleratorApplicationEngine();
const result = await engine.apply(
  [legalAccelerator],
  {
    companyName: "Metro Legal Partners",
    toneOfVoice: "Authoritative, dignified, precise",
    brandColors: {
      primary: "#0F172A",
      secondary: "#B45309"
    }
  },
  {
    projectId: "metro-legal",
    includedFeatures: ["attorney-directory", "ip-calculator"]
  }
);

console.log("Applied", result.summary);
console.log("Impact Count:", result.impacts.length);
```

---

## 3. Validation & Test Scenarios

### Automated Verification Tests
Run the complete accelerator validation test suite:
```bash
npm run test -- packages/accelerator-*
```

### Cross-Industry Test Matrix
Verify that all 8 core industry accelerators compile into valid SiteSpecs without errors:
- Accounting (`core:accounting-firm`)
- Legal (`core:law-firm`)
- Veterinary (`core:veterinary-clinic`)
- Healthcare (`core:healthcare-practice`)
- Construction (`core:construction-builder`)
- Agency (`core:marketing-agency`)
- SaaS (`core:b2b-saas`)
- Education (`core:education-academy`)

