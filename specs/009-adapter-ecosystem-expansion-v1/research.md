# Research & Architectural Analysis: Adapter Ecosystem Expansion v1

## Objective & Problem Space

SiteSpec is built upon the constitutional doctrine:
1. **The Specification Is The Product.**
2. **SiteSpec is the canonical source of truth.**
3. **Frameworks, CMS platforms, and deployment providers are replaceable adapters.**
4. **No adapter may introduce platform-specific or framework-specific concepts into SiteSpec.**

Previously, the platform demonstrated initial end-to-end viability using a fixed set of baseline implementations:
- Frontend: Astro (`packages/astro-generator`)
- CMS: WordPress / ACF / WPGraphQL (`packages/wordpress-adapter`, `packages/acf-adapter`, `packages/wpgraphql-adapter`)
- Deployment: Cloudflare Pages / Workers (`packages/deployment-adapter`, `packages/cloudflare-adapter`)

However, these were largely point-to-point generators or early bespoke adapters rather than implementations of a unified, open adapter platform. The primary risk in ecosystem expansion is building Next.js, Sanity, and Payload in isolation, only to discover differing contract demands.

Therefore, this expansion proves that:
```
SiteSpec
   ↓
Adapter Framework
   ↓
Any Target (Astro, Next.js, WordPress, Sanity, Payload, Cloudflare, Vercel, Netlify)
```
remains completely decoupled, deterministic, and strictly driven by standard lifecycle contracts and capability declarations.

---

## 1. Adapter Framework Contracts & Lifecycle

All adapters across all three categories (Frontend, CMS, Deployment) inherit from a base adapter contract and implement standardized lifecycle phases:

```typescript
export interface BaseAdapter<TCapabilities extends Record<string, boolean>> {
  readonly id: string;           // e.g., 'nextjs', 'sanity', 'vercel'
  readonly name: string;         // e.g., 'Next.js Frontend Adapter'
  readonly version: string;      // semver
  readonly category: 'frontend' | 'cms' | 'deployment';
  readonly capabilities: TCapabilities;

  /**
   * Validates whether the given SiteSpec or configuration can be supported by this adapter.
   */
  validate(context: ValidationContext): Promise<AdapterValidationResult>;
}
```

### Categorical Adapter Lifecycles

1. **FrontendAdapter**:
   - `validate(spec: SiteSpecV1, options?: FrontendOptions): Promise<AdapterValidationResult>`
   - `generate(spec: SiteSpecV1, options: FrontendGenerateOptions): Promise<FrontendGenerateResult>`
   - `build?(projectPath: string, options?: BuildOptions): Promise<BuildResult>`

2. **CMSAdapter**:
   - `validate(spec: SiteSpecV1, options?: CMSOptions): Promise<AdapterValidationResult>`
   - `generate(spec: SiteSpecV1, options: CMSGenerateOptions): Promise<CMSGenerateResult>`
   - `exportSchema?(spec: SiteSpecV1): Promise<CMSSchemaExport>`

3. **DeploymentAdapter**:
   - `validate(context: DeploymentValidationContext): Promise<AdapterValidationResult>`
   - `package(input: PackageInput): Promise<PackageResult>`
   - `deploy(input: DeploymentInput): Promise<DeploymentResult>`

---

## 2. Capability Model

Instead of planning engines, CLI commands, or core models checking `if (target === 'nextjs')`, systems query the adapter's declared capabilities:

### Frontend Capabilities
- `staticGeneration`: boolean (SSG)
- `ssr`: boolean (Server-Side Rendering)
- `isr`: boolean (Incremental Static Regeneration)
- `apiRoutes`: boolean
- `imageOptimization`: boolean
- `clientHydration`: boolean
- `customRouting`: boolean

### CMS Capabilities
- `contentModeling`: boolean
- `taxonomies`: boolean
- `relationships`: boolean
- `globals`: boolean
- `mediaHandling`: boolean
- `draftContent`: boolean
- `webhooks`: boolean
- `graphql`: boolean

### Deployment Capabilities
- `staticHosting`: boolean
- `serverlessFunctions`: boolean
- `edgeFunctions`: boolean
- `previewDeployments`: boolean
- `envVarManagement`: boolean
- `customDomains`: boolean

---

## 3. Dynamic Adapter Registry

The `AdapterRegistry` provides a centralized runtime catalog:
- Registration: Explicit registration via plugin or package import (`registry.register(adapter)`).
- Categorical Querying: `registry.getFrontend(id)`, `registry.getCMS(id)`, `registry.getDeployment(id)`.
- Capability Filtering: `registry.findByCapability('frontend', { ssr: true })`.
- Pre-flight Compatibility Inspection: Compares the feature requirements extracted from a SiteSpec against the declared capabilities of a target adapter, returning warnings and blocking errors.

---

## 4. Existing Adapter Migration Strategy (Crucial Architectural Gate)

Before building Next.js or any other new target, existing baseline targets **must** be migrated into the unified adapter framework:
1. Wrap/refactor `packages/astro-generator` into `AstroFrontendAdapter` implementing `FrontendAdapter`.
2. Wrap/refactor `packages/wordpress-adapter` (and associated ACF/WPGraphQL integrations) into `WordPressCMSAdapter` implementing `CMSAdapter`.
3. Wrap/refactor `packages/cloudflare-adapter` and `packages/deployment-adapter` into `CloudflareDeploymentAdapter` implementing `DeploymentAdapter`.

If Astro, WordPress, and Cloudflare run cleanly inside the new `AdapterFramework` and `AdapterRegistry` without changing SiteSpec planning artifacts, the framework contracts are validated.

---

## 5. Next.js, Sanity, Payload, Vercel & Netlify Strategies

### Next.js Frontend Adapter
- App Router / React Server Components target.
- Maps SiteSpec pages to `app/[...slug]/page.tsx` or discrete page folders.
- Maps SiteSpec design tokens into CSS variables / Tailwind tokens.
- Generates clean TypeScript components and layout wrappers.
- Runs `npm run build` validation to ensure output is build-ready.

### Sanity CMS Adapter
- Generates Sanity Studio v3 schema definitions (`defineType`, `defineField`).
- Maps document types, field groups, relationships (`reference`), and singletons/globals.

### Payload CMS Adapter
- Generates Payload CMS v3 TypeScript configuration files (`payload.config.ts`, collections, globals).
- Maps SiteSpec collections, field types, relationships, and upload collections.

### Vercel Deployment Adapter
- Configures `vercel.json` and invokes Vercel CLI / REST API build & deploy flows.
- Implements `package()` and `deploy()` lifecycle hooks.

### Netlify Deployment Adapter
- Configures `netlify.toml` and invokes Netlify CLI / API deployment flows.
- Implements `package()` and `deploy()` lifecycle hooks.

---

## 6. Compatibility & Validation Engine

The `adapter-validation` package performs:
1. **Contract Validation**: Runtime verification that any object registered implements required methods and attributes.
2. **Capability Validation**: Validates whether the declared capabilities match expected schema definitions.
3. **SiteSpec Compatibility Report**:
   - Inspects SiteSpec (e.g. checks if dynamic server endpoints, custom taxonomies, or media collections are defined).
   - Validates that the selected frontend and CMS adapters declare support for those features.
   - Outputs a structured `CompatibilityReport` with info, warnings, and errors.

