# Phase 0 Research: Build & Deployment Pipeline v1

## Research Overview & Key Decisions

### Decision 1: Monorepo Package Topology & Responsibilities
- **Decision**: Introduce three dedicated TypeScript packages within `packages/`:
  1. `packages/build-pipeline`: Pipeline orchestrator, stage lifecycle engine, verification manager, packaging manager, and CLI/programmatic entrypoint.
  2. `packages/deployment-adapter`: Abstract deployment interface, contract definitions, environment configuration parser, and provider registry.
  3. `packages/cloudflare-adapter`: Concrete deployment adapter implementing the Cloudflare Pages deployment contract via the official Cloudflare Direct Upload / Pages API.
- **Rationale**:
  - Complies strictly with Constitution Principle VIII (Replaceable Adapters), Principle XI (Separation Of Concerns), and Principle XII (Vendor Independence).
  - The core build pipeline remains 100% cloud-agnostic; Cloudflare-specific details are quarantined inside `packages/cloudflare-adapter`.
  - Future providers (Vercel, Netlify, AWS, Azure) implement `@sitespec/deployment-adapter` without touching the build pipeline or canonical SiteSpec.
- **Alternatives Considered**:
  - *Single monolithic pipeline package*: Rejected because coupling Cloudflare dependencies directly to the pipeline would violate vendor independence and make testing/mocking cloud deployments brittle.
  - *Inlining deployment in Astro generator*: Violates separation of concerns (Astro generator produces code; it does not deploy infrastructure).

---

### Decision 2: Generator Orchestration Order & In-Memory / File Contract Hand-off
- **Decision**: Execute stages in a strict directed acyclic dependency chain:
  ```text
  SiteSpec (JSON/YAML)
       ↓
  Stage 1: Validation Engine (@sitespec/core validate)
       ↓
  Stage 2: WordPress Adapter (@sitespec/wordpress-adapter)
       ↓
  Stage 3: ACF Adapter (@sitespec/acf-adapter)
       ↓
  Stage 4: WPGraphQL Adapter (@sitespec/wpgraphql-adapter)
       ↓
  Stage 5: Astro Generator (@sitespec/astro-generator)
       ↓
  Stage 6: Build Verification (Astro build + contract validation)
       ↓
  Stage 7: Packaging (Standardized .sitespec-pkg bundle with provenance)
       ↓
  Stage 8: Deployment Adapter (Cloudflare Pages or target provider)
  ```
- **Rationale**:
  - WPGraphQL depends on both WordPress structures and ACF field group schemas.
  - Astro frontend generation and build consumption depend on the resolved WPGraphQL queries and schema contracts.
  - Build verification acts as a hard stop: if verification fails, packaging or deployment is completely blocked.
- **Alternatives Considered**:
  - *Parallel CMS & Frontend Generation*: Rejected because Astro generator consumes schema definitions and query contracts produced by the CMS and WPGraphQL adapters.

---

### Decision 3: Phased MVP Milestone Strategy (Pre-Deployment Isolation)
- **Decision**: Establish an explicit MVP Milestone 1 that halts after producing and verifying a complete deployable bundle:
  `SiteSpec → Generate Everything → Build Everything → Produce Deployable Bundle`
  Only once Milestone 1 passes end-to-end locally and in tests do we activate Milestone 2: Cloudflare Deployment.
- **Rationale**:
  - Isolates generator and build debugging from network, credentials, and cloud provider API nuances.
  - Enables 100% offline and deterministic testing of the entire website stack without external API tokens.

---

### Decision 4: Build Verification Strategy
- **Decision**: Automated verification includes:
  1. *Spec & IR Integrity*: Zero validation diagnostics from `@sitespec/core`.
  2. *CMS Artefact Check*: Confirm ACF JSON sync files, PHP registration files, and WPGraphQL schema definitions are emitted and non-empty.
  3. *Astro Build Verification*: Execute Astro compilation (`astro build` / programmatic compiler API) in isolated temp workspace to confirm zero syntax, TypeScript, or asset bundling errors.
  4. *GraphQL Query Contract Check*: Validate that every GraphQL query generated for Astro pages conforms to the emitted WPGraphQL schema definitions.
  5. *Asset Integrity*: Verify expected static distribution outputs exist (HTML index, 404, robots.txt, CSS/JS bundles).
- **Rationale**:
  - Adheres to Constitution Section 10 (Quality Standards: Generated Output Verification) and Non-Negotiable Constraint #10.
  - Prevents broken deployments from ever reaching staging or production.

---

### Decision 5: Standardized Artifact Packaging Specification (`.sitespec-pkg`)
- **Decision**: Packaging stage creates a deterministic build archive directory with:
  ```text
  .sitespec-pkg/
  ├── manifest.json            # Spec version, hash, generator versions, timestamp, target env
  ├── sitespec.snapshot.json   # Immutable canonical SiteSpec snapshot
  ├── cms/                     # WordPress, ACF, and WPGraphQL artifacts
  │   ├── php/
  │   ├── acf-json/
  │   └── wpgraphql-schema.graphql
  ├── frontend/                # Compiled static distribution from Astro (e.g. dist/)
  └── verification-report.json # Automated check scores and build logs
  ```
- **Rationale**:
  - Provides complete traceability metadata (Constitution Principle VII & Principle IX).
  - Reproducible: two runs with identical inputs produce identical manifest hashes and asset trees.

---

### Decision 6: Environment Model & Secret Isolation
- **Decision**: Define `EnvironmentConfig` as an external runtime context injected into the pipeline, supporting `development`, `staging`, and `production`.
  - Format: Environment variables (`SITESPEC_ENV`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, etc.) or dedicated config files (`sitespec.env.{env}.json`) excluded from version control.
  - Canonical SiteSpec remains completely free of credentials, tokens, and target URLs.
- **Rationale**:
  - Enforces Constitution Principle XI (Separation of Concerns) and Non-Negotiable Constraints #6 & #8.

---

### Decision 7: Cloudflare Pages Deployment Provider
- **Decision**: `packages/cloudflare-adapter` implements `@sitespec/deployment-adapter` using Cloudflare Pages Direct Upload API (`@cloudflare/workers-types` / REST API or Wrangler programmatic API).
- **Rationale**:
  - Cloudflare Pages Direct Upload allows deploying pre-compiled static assets and optional Edge Functions without requiring Cloudflare to run the generator or hold private repository hooks.

