# Research & Architectural Decisions: Information Architecture Engine v1

## 1. Domain Separation & Monorepo Packages

- **Decision**: Split the architecture across two focused packages in `packages/`:
  1. `packages/architecture-blueprint`: Pure domain types, Zod schemas, validation rules (referential integrity, cognitive menu limits, journey reachability), and serialization utilities. Zero dependencies on AI or execution logic.
  2. `packages/information-architecture`: Analysis engines, page planner, navigation generator, user journey mapper, conversion strategist, section planner, industry adapters/heuristics, and review/mutation service. Depends on `packages/architecture-blueprint` and `packages/business-discovery`.
- **Rationale**: Strict adherence to SiteSpec Constitution Principles I, III, IV, V, and XI (Separation of Concerns). The blueprint model must be completely portable, versionable, and consumable by future downstream generators (Content Model Engine, Design System Engine, SiteSpec Generator) without dragging in prompt runner or generator engine dependencies.
- **Alternatives Considered**:
  - *Single package (`packages/information-architecture`)*: Rejected because downstream consumers (e.g., Content Model Engine, SiteSpec Generator) would be forced to depend on the analysis and prompt runner code just to read or validate an `ArchitectureBlueprint`.
  - *Three packages including `packages/ia-planning`*: Considered, but found premature. Keeping the synthesis engines together under `packages/information-architecture` while isolating the data model in `packages/architecture-blueprint` gives optimal balance and clean modularity.

## 2. Synthesis Strategy: Deterministic Scaffolding + Contextual AI Augmentation

- **Decision**: Implement a two-tiered generation architecture:
  1. **Deterministic Rule Engine (Scaffolding)**: Evaluates the `BusinessProfile` (offerings, industry, business model, locations, goals) using deterministic rule sets and industry archetypes to build the skeleton of pages, default paths, standard navigation menus, and standard section flows.
  2. **Contextual AI Refiner (Optional / Pluggable via Provider Interface)**: Enriches section intents, crafts tailored micro-copy intents, nuances persona journeys, and adjusts page hierarchies for niche business models. Constrained by strict Zod structured outputs.
  3. **Referential Integrity Validator**: Validates the resulting blueprint against strict graph rules (all menu links point to existing pages, all personas have valid paths, no dead ends, depth limits respected).
- **Rationale**: Aligns directly with Constitution Principle VI (Deterministic Generation Over AI Code Generation) and Principle XV (Explicit Specifications Over Implicit Behaviour). Guarantees reproducible baseline site architectures even without external LLM calls (100% offline testability), with AI operating strictly as an intelligent upstream assistant under schema enforcement.
- **Alternatives Considered**:
  - *Pure LLM generation (single prompt emitting complete blueprint JSON)*: Rejected because it violates determinism, creates flaky tests, risks hallucinating invalid page references or cyclic navigation, and breaks golden snapshot guarantees.
  - *Pure static templates*: Rejected because rigid templates cannot adapt intelligently to varied business offerings, multi-location models, or custom personas without extensive human refactoring.

## 3. Architecture Blueprint Model Structure

- **Decision**: Define the canonical blueprint with 5 core relational dimensions:
  1. **Pages (`pages: PageDefinition[]`)**: Unique ID, slug, URL path, title, archetype (e.g., `HOME`, `ABOUT`, `SERVICE_HUB`, `SERVICE_DETAIL`, `LOCATION_HUB`, `LOCATION_DETAIL`, `CONTACT`, `CASE_STUDIES`, `BLOG`, `FAQ`, `LEGAL`), parent page ID (tree hierarchy), SEO intent, and ordered `sectionPlans`.
  2. **Navigation (`navigation: { primary, footer, utility?, mobile? }`)**: Hierarchical menus where each item has an ID, display label, target page ID reference, optional external URL, children items, and display style (standard, dropdown, CTA button).
  3. **User Journeys (`userJourneys: UserJourney[]`)**: Persona ID reference, motivation, entry page ID, ordered sequence of journey step page IDs, validation/proof requirements, and terminal conversion action.
  4. **Conversion Strategy (`conversionStrategy: ConversionStrategy`)**: Primary conversion goal (e.g. consultation booking, quote request), secondary conversion goals (e.g. newsletter, case study download), and page-level CTA allocations.
  5. **Section Plans (`sectionPlans: SectionPlan[]`)**: Contained within each page. Defines section archetype (e.g. `HERO`, `VALUE_PROP`, `OFFERING_SHOWCASE`, `SOCIAL_PROOF`, `PROCESS_FLOW`, `FAQ`, `CONVERSION_BANNER`), functional purpose, required informational elements, and CTA binding.
- **Rationale**: Maps directly to how UX architects design websites and provides exact, unambiguous semantic inputs for subsequent Content Modeling and SiteSpec generation.
- **Alternatives Considered**:
  - *Flat page list without section plans*: Rejected because downstream Content Model Engine would have no basis for determining what fields or content types each page requires.
  - *Direct component tree (referencing UI blocks)*: Rejected because Constitution Principle IV forbids framework/UI component coupling at this planning layer.

## 4. Human Review, Mutation, and Provenance Workflow

- **Decision**: Provide an interactive `BlueprintReviewService` with granular mutation methods:
  - `addPage`, `updatePage`, `removePage`, `reorderPages`
  - `updateNavigationItem`, `reorderNavigationItems`, `setMenuStructure`
  - `updateSectionPlan`, `reorderSectionPlans`
  - `updateUserJourney`, `updateConversionStrategy`
  - `verifyNode`: Flags specific nodes as `isHumanModified: true`.
  - `approveBlueprint`: Validates integrity, transitions status from `draft` to `approved`, stamps approval audit metadata (timestamp, user, hash), and seals the blueprint version.
- **Rationale**: Fulfills Constitution Principle VII (Human Review Before Generation) and Principle XIV (Automation With Human Oversight). Ensures the visual review step becomes an authoritative checkpoint.
- **Alternatives Considered**:
  - *Raw JSON editing*: Too error-prone; invalidates referential integrity (e.g., renaming a page ID breaks menu items and user journeys).
  - *Immediate auto-approval*: Explicitly forbidden by constitutional principles.

## 5. Testing & Validation Strategy

- **Decision**: Establish a three-level test harness:
  1. **Structural & Referential Unit Tests**: Validates Zod schemas, unique slug enforcement, menu item target resolution, persona journey reachability, and cycle detection.
  2. **Industry Scenario Golden Tests**: Tests 7 benchmark business profiles (Professional Services, Medical/Clinic, Legal, SaaS, Construction, Education, Ecommerce) and verifies deterministic sitemap, navigation, and section outputs against golden snapshots.
  3. **Review & Mutation State Tests**: Simulates human designer overrides, verifying that mutations preserve graph integrity and approval sealing locks the specification.
- **Rationale**: Guarantees zero regressions, 100% offline verification, and fast local CI loops (< 3s execution).

