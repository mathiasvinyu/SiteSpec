# Quickstart Validation Guide: Design System Engine v1

**Branch**: `design-system-engine-v1` | **Date**: 2026-10-31 | **Spec**: [spec.md](./spec.md)

This quickstart guide documents the step-by-step verification procedures to validate that the Design System Engine successfully transforms business, architectural, and content models into a canonical, reviewable `DesignSystemBlueprint`.

---

## 1. Prerequisites & Setup

Ensure dependencies are installed and monorepo packages are linked:

```bash
npm install
npm run build
```

---

## 2. Running Design System Engine Tests

Execute the unit and scenario tests for the design system packages:

```bash
# Test Design Blueprint schemas and contrast validation
npm test --workspace=packages/design-blueprint

# Test Brand Personality, Visual Direction, and Token Strategy engines
npm test --workspace=packages/design-strategy

# Test End-to-End Orchestrator and Review Lifecycle
npm test --workspace=packages/design-system
```

---

## 3. Programmatic End-to-End Execution Scenario

Verify generation across diverse business archetypes using standard fixtures:

```typescript
import { DesignSystemEngine } from "@sitespec/design-system";
import { DesignReviewService } from "@sitespec/design-system";
import { DesignBlueprintValidator } from "@sitespec/design-blueprint";

// 1. Prepare generation context from approved upstream blueprints
const context = {
  businessProfile: legalFirmProfileFixture,
  architectureBlueprint: legalArchitectureFixture,
  contentModelBlueprint: legalContentModelFixture,
};

// 2. Execute Design System Engine
const engine = new DesignSystemEngine();
const blueprintDraft = await engine.generate(context);

// 3. Assert Blueprint Syntactic & Semantic Integrity
const validator = new DesignBlueprintValidator();
const validation = validator.validate(blueprintDraft);
console.assert(validation.valid === true, "Blueprint must pass validation");
console.assert(blueprintDraft.review.status === "draft", "Status must start in draft");

// 4. Assert Contrast Compliance
console.assert(
  blueprintDraft.accessibility.overallCompliance !== "non-compliant",
  "Palette must satisfy WCAG AA contrast rules"
);

// 5. Test Review and Human Approval Workflow
const reviewService = new DesignReviewService();
const inReview = reviewService.startReview(blueprintDraft, "reviewer-123");
console.assert(inReview.review.status === "in-review");

const approvedBlueprint = reviewService.approve(
  inReview,
  "reviewer-123",
  "Approved brand palette and typography scales"
);

console.assert(approvedBlueprint.review.status === "approved");
console.assert(approvedBlueprint.metadata.contentHash !== undefined, "Hash must be sealed");
```

---

## 4. Expected Outcomes

- **Deterministic Generation**: Repeated runs with identical inputs produce identical token scales, typography pairings, and brand traits.
- **Zero Framework Leakage**: Output blueprint contains zero HTML/JSX tags, CSS class strings, or Tailwind directives.
- **Full Traceability**: Blueprint metadata contains links to upstream `sourceBusinessProfileId`, `sourceArchitectureBlueprintId`, and `sourceContentModelBlueprintId`.

