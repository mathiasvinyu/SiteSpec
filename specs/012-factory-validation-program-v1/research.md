# Phase 0 Research: Specification Factory Validation Program v1

**Feature**: Specification Factory Validation Program v1
**Status**: Completed
**Date**: 2026-11-04

---

## 1. Research Objectives

1. Determine the architecture and lifecycle runner design for executing the complete 10-project matrix across the 4 required sectors (Professional Services, Local Business, Digital, Complex Multi-Location).
2. Establish the exact 5-dimensional scoring model (Planning Quality, SiteSpec Quality, Generated Site Quality, Accelerator Quality, AI Refinement Quality) with objective formulas and threshold definitions.
3. Determine how to simulate and verify generation and deployment across multi-target adapters without requiring live paid cloud infrastructure while preserving full fidelity to the SiteSpec Constitution.
4. Establish the schema and storage format for project validation findings, scores, and the Project Validation Dashboard v1.

---

## 2. Research Decisions & Findings

### Decision 1: Lifecycle Execution Harness Architecture
- **Decision**: Implement a headless lifecycle runner (`packages/factory-validation-engine` / `packages/validation-runner`) that programmatically drives each project fixture through the 8 stages:
  1. `business-discovery`: Generates structured domain answers and intent.
  2. `architecture`: Generates information architecture sitemap and page hierarchy.
  3. `content-model`: Generates domain entities, attributes, and relationships.
  4. `design-system`: Binds typography, palette, and component design tokens.
  5. `sitespec`: Serializes and validates the canonical SiteSpec specification JSON.
  6. `review`: Passes the specification through the governance review and approval state machine.
  7. `generation`: Compiles the approved specification via target generators (`@sitespec/sitespec-generator`, `@sitespec/astro-generator`, etc.).
  8. `deployment`: Runs static build verification, asset packaging, and smoke-test route simulation.
- **Rationale**: Utilizing the existing modular packages (`packages/business-discovery`, `packages/information-architecture`, `packages/content-model`, `packages/sitespec-generator`, etc.) provides end-to-end realism. Running headless via TypeScript orchestration allows automated, deterministic regression testing in local/CI environments.
- **Alternatives Considered**: Manual end-to-end authoring via interactive CLI prompts (rejected: not reproducible or scalable for automated regressions) vs. static fixtures without lifecycle compilation (rejected: misses generator and adapter runtime verification).

---

### Decision 2: 5-Dimensional Quality Scoring Rubric
- **Decision**: Define a normalized 0-100 scoring model for each of the 5 required dimensions:
  1. **Planning Quality (PQ, 0-100)**:
     - Architecture validity (0-25): Depth, orphan page count, routing validity.
     - User journey completeness (0-25): Primary persona journeys mapped to actions.
     - Entity completeness (0-25): Required domain attributes and field types present.
     - Relationship integrity (0-25): Foreign key / reference validity, absence of broken bindings.
  2. **SiteSpec Quality (SQ, 0-100)**:
     - Syntactic schema validity (0-40): 40 if 0 schema errors; deductions per warning/error.
     - Semantic referential integrity (0-40): Component, page, and content bindings resolved.
     - Non-contradiction & completeness (0-20): Absence of conflicting constraints or circular references.
  3. **Generated Site Quality (GQ, 0-100)**:
     - Build compilation (0-40): Clean compile with target adapter.
     - Deployment/packaging readiness (0-20): Clean manifest, assets, routes emitted.
     - Navigation & route integrity (0-20): 100% of defined routes resolvable with valid internal links.
     - Content model rendering (0-20): Content bindings correctly populated in generated output templates.
  4. **Accelerator Quality (AQ, 0-100)**:
     - Recommendation accuracy (0-40): Correct industry matched with confidence > 0.8.
     - Domain acceleration utility (0-40): Sector-specific types/components pre-populated accurately.
     - Noise minimization (0-20): Absence of irrelevant/boilerplate cruft requiring deletion.
  5. **AI Refinement Quality (RQ, 0-100)**:
     - Blast radius / impact analysis accuracy (0-35): Correct affected pages/components identified.
     - Diff intelligibility (0-35): Clean canonical spec diff without extraneous mutations.
     - Governance compliance (0-30): Proper approval gate enforcement, zero direct code tampering.
- **Overall Score**: Weighted composite: `(0.20 * PQ) + (0.25 * SQ) + (0.25 * GQ) + (0.15 * AQ) + (0.15 * RQ)`.
- **Rationale**: Distinct dimensional scoring isolates whether failures are upstream (planning/accelerators) or downstream (generation/adapters), providing direct diagnostic signals.
- **Alternatives Considered**: Binary Pass/Fail (rejected: fails to distinguish between minor warning and build failure; obscures marginal improvements).

---

### Decision 3: The 10-Project Test Matrix Archetypes
- **Decision**: Construct formal project specifications for the 10 defined industry archetypes:
  - **Professional Services**:
    1. *Accounting Firm* (`acc-firm-ledger`): Tax services, corporate advisory, consultation booking, team credentials.
    2. *Law Firm* (`law-firm-justice`): Practice areas, attorney profiles, case studies, consultation lead gen.
    3. *Consulting Firm* (`consulting-apex`): Whitepapers, case studies, multi-tiered service offerings, client testimonials.
  - **Local Business**:
    4. *Veterinary Practice* (`vet-paws-care`): Emergency banner, service catalog, pet intake forms, appointment requests.
    5. *Construction Company* (`build-apex-contractors`): Project gallery, equipment capabilities, bid request workflow, licenses/bonding.
    6. *Medical Practice* (`med-harbor-health`): Provider bios, patient portal links, insurance acceptance list, compliance disclosures.
  - **Digital**:
    7. *SaaS Product* (`saas-cloudpulse`): Feature comparison matrix, pricing tiers, interactive demo request, documentation link.
    8. *Marketing Agency* (`agency-growthcraft`): Portfolio showcase, client logos, case studies, lead capture funnel.
    9. *Online Course Business* (`course-skillforge`): Course curriculum, instructor bio, student reviews, enrollment CTA.
  - **Complex**:
    10. *Multi-Location Enterprise* (`enterprise-omnicorp`): Hierarchical sitemap (20+ pages), 5+ regional office entities, localized contact forms, complex taxonomy, and multi-region routing.
- **Rationale**: Spans low-interactivity brochure sites, regulated healthcare/legal requirements, digital SaaS conversion funnels, and enterprise hierarchical structures.

---

### Decision 4: AI Refinement Stress-Test Standard Scenarios
- **Decision**: Standardize 4 reproducible mutation recipes tested across the matrix:
  1. `add-careers`: Injects a Careers page, JobPosting content model, and ApplicationForm component.
  2. `add-location`: Injects a secondary physical location entity, updates contact routes, and binds map tokens.
  3. `improve-lead-gen`: Injects modal call-to-actions, consultation forms, and testimonial proof sections.
  4. `add-resource-library`: Injects Resource/Article content types, taxonomy filters, and paginated listing templates.
- **Rationale**: Mirrors the four most frequent post-launch customer refinement requests and verifies impact analysis across content models, pages, and components.

---

### Decision 5: Validation Dashboard v1 Architecture
- **Decision**: Implement the Project Validation Dashboard as both:
  1. A structured JSON report generator (`validation-summary.json`) with machine-readable scorecard and failure logs.
  2. A dedicated CLI view (`sitespec validate:dashboard`) and interactive Next.js dashboard view (`packages/validation-dashboard` or embedded in `@sitespec/preview`).
- **Rationale**: Allows immediate automated execution in CI (headless JSON output with pass/fail exit code) while giving human architects a visual dashboard to inspect scores, failure taxonomies, and strategic recommendations.

