# Quickstart Guide: Marketplace & Knowledge Exchange v1

**Feature**: Marketplace & Knowledge Exchange v1
**Directory**: `specs/011-marketplace-knowledge-exchange-v1`
**Status**: Ready for Verification

## 1. Overview
This quickstart outlines the core scenarios for validating the Marketplace & Knowledge Exchange platform features across all 12 planned milestones.

## 2. Prerequisites
- SiteSpec Core Monorepo built and available.
- Node.js 18+ and pnpm / npm workspace initialized.
- Existing governance, diff, and timeline packages linked.

## 3. Core Validation Scenarios

### Scenario A: Publish and Validate a Market Asset
```bash
# 1. Run validation against a draft industry accelerator asset
pnpm --filter @sitespec/marketplace-validation test

# 2. Package and submit asset for publication
sitespec marketplace publish \
  --path ./examples/accelerators/healthcare-clinic \
  --version 1.0.0 \
  --visibility global \
  --notes "Initial validated release of Healthcare Clinic Accelerator"

# Expected Outcome:
# - Structural schema validation: PASSED
# - Compatibility verification: PASSED (SiteSpec >= 1.0.0)
# - Governance review: APPROVED (Verified Partner)
# - Registry status: PUBLISHED
```

### Scenario B: Discover and Filter Assets
```bash
# Search for verified healthcare accelerators in the global marketplace
sitespec marketplace search \
  --industry healthcare \
  --type accelerator \
  --min-rating 4.5

# Expected Outcome:
# - Returns matching Healthcare Clinic Accelerator (v1.0.0)
# - Displays badges: [Verified Partner], [Global Scope], [Downloads: 0]
```

### Scenario C: Install Asset into Target SiteSpec Project
```bash
# In target project workspace
cd ./projects/demo-clinic
sitespec marketplace install healthcare-clinic@1.0.0

# Expected Outcome:
# - Validates project compatibility
# - Links specification blueprint, content model, and design tokens into project manifest
# - Registers active installation record in project configuration
```

### Scenario D: Fork into Organization Variant & Track Lineage
```bash
# Fork the global accelerator into an enterprise private library
sitespec marketplace fork healthcare-clinic \
  --to-org "acme-health" \
  --name "acme-telehealth-variant"

# Inspect lineage
sitespec marketplace lineage acme-telehealth-variant

# Expected Outcome:
# Lineage DAG:
# [Global] healthcare-clinic (v1.0.0)
#    └── [Fork] acme-telehealth-variant (v1.0.0-dev)
```

### Scenario E: Recommendation Engine Evaluation
```bash
# Request recommendations for a B2B SaaS project
sitespec marketplace recommend \
  --industry saas \
  --goal "lead-generation" \
  --type "b2b-portal"

# Expected Outcome:
# - Returns top 3 ranked blueprints and content models with confidence scores (> 85%) and matching rationales.
```

