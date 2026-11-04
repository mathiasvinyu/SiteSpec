# Specification Factory Validation Program

## Overview
The Specification Factory Validation Program is an empirical platform-readiness initiative that shifts focus from speculative feature development to rigorously verifying that SiteSpec delivers production-grade web properties across representative industries.

Instead of asking *"What should we build next?"*, the program asks: **"Does the existing system actually deliver value?"**

---

## 1. 10-Project Cross-Industry Matrix

| Sector | Project ID | Archetype | Routes | Content Types |
|---|---|---|---|---|
| **Professional Services** | `acc-firm-ledger` | Accounting Firm | 6 | TeamMember, ServiceOffering, CaseStudy |
| **Professional Services** | `law-firm-justice` | Law Firm | 5 | Attorney, PracticeArea |
| **Professional Services** | `consulting-apex` | Consulting Firm | 5 | Whitepaper, ImpactStory |
| **Local Business** | `vet-paws-care` | Veterinary Practice | 5 | CarePlan, Veterinarian |
| **Local Business** | `build-apex-contractors` | Construction Company | 5 | ProjectGalleryItem |
| **Local Business** | `med-harbor-health` | Medical Practice | 5 | Physician, InsuranceCarrier |
| **Digital** | `saas-cloudpulse` | SaaS Product | 5 | PricingTier, IntegrationTool |
| **Digital** | `agency-growthcraft` | Marketing Agency | 5 | PortfolioShowcase |
| **Digital** | `course-skillforge` | Online Course Business | 5 | CourseCurriculum, AlumniReview |
| **Complex** | `enterprise-omnicorp` | Multi-location Enterprise | 12 | RegionalLogisticsHub, ExecutiveLeader, ESGReport |

---

## 2. 8-Stage Lifecycle Pipeline

Every project in the validation matrix executes through all 8 lifecycle phases:
```
Business Discovery → Architecture → Content Model → Design System → SiteSpec → Review → Generation → Deployment
```

1. **Business Discovery**: Ingests stakeholder intents, core offerings, and target audiences.
2. **Architecture**: Synthesizes canonical sitemaps and page hierarchy.
3. **Content Model**: Defines structured domain entities, field types, and validation constraints.
4. **Design System**: Applies cohesive color palettes, typography tokens, and radii.
5. **SiteSpec**: Compiles and serializes the canonical, hashable SiteSpec v1 specification document.
6. **Review**: Passes through governance gates and formal human-in-the-loop sign-off.
7. **Generation**: Deterministically emits target framework components and routes (e.g. Astro).
8. **Deployment**: Runs automated build compilation, packaging, and routing smoke verification.

---

## 3. 5-Dimensional Quality Scoring Model

Each project is evaluated and scored (0–100) across 5 core dimensions:

1. **Planning Quality (20% Weight)**:
   - Architecture depth and routing validity.
   - User journey coverage across target audiences.
   - Entity modeling completeness and attribute richness.
   - Relationship and foreign-key integrity.

2. **SiteSpec Quality (25% Weight)**:
   - Syntactic schema validation (JSON Schema Draft 2020-12 compliance).
   - Stage 2 Semantic referential integrity (component & route resolution).
   - Contradiction and circular reference detection.

3. **Generated Site Quality (25% Weight)**:
   - Clean build compilation in target adapter without syntax errors.
   - Packaging readiness and manifest generation.
   - 100% route resolvability and navigation link integrity.
   - Content model representation fidelity.

4. **Accelerator Quality (15% Weight)**:
   - Industry recommendation accuracy.
   - Domain acceleration utility vs boilerplate cruft (noise ratio).

5. **AI Refinement Quality (15% Weight)**:
   - Blast radius / impact analysis accuracy.
   - Intelligibility of canonical specification diffs.
   - Adherence to review governance gates.

---

## 4. Standard Refinement Stress-Test Scenarios

Tested across the archetypes to verify post-generation specification evolution:
- `add-careers`: Adds Careers page, JobPosting content models, and application forms.
- `add-location`: Adds secondary physical locations, localized maps, and multi-office contact views.
- `improve-lead-gen`: Embeds consultation intake funnels, trust proofs, and CTA sections.
- `add-resource-library`: Adds filterable whitepaper libraries, taxonomy categories, and search.

---

## 5. Systemic Findings & Strategic Roadmap

Validation runs systematically record discoveries into 4 finding buckets:
- **Missing Planning Patterns**: e.g., Native Membership/Gated Access portals; Franchise Regional Routing.
- **Weak Accelerators**: e.g., Generic clinic accelerators overlapping Veterinary and Human healthcare.
- **SiteSpec Gaps**: e.g., Dynamic route parameter schema validation in Stage 2 referential checks.
- **UX Improvements**: e.g., Surfacing enterprise multi-location questions earlier in business discovery.

### CLI Commands
```bash
# Run a single archetype with refinement
sitespec validate:project --id acc-firm-ledger --refine add-careers

# Run full 10-project matrix
sitespec validate:matrix

# Display Project Validation Dashboard v1 and export summary
sitespec validate:dashboard --out reports/factory-validation-baseline-v1.json
```

