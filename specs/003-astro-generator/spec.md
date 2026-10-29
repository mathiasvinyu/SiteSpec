# Feature Specification: Astro Generator v1

**Feature Branch**: `astro-generator`

**Created**: 2026-10-29

**Status**: Draft

**Input**: User description: "Create a specification for Astro Generator v1. The project follows a specification-first architecture where SiteSpec is the canonical source of truth and Astro is an implementation target. The generator transforms a validated SiteSpec document into a complete, working, brochure-style Astro website deterministically."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Deterministic Compilation of a Validated SiteSpec into a Working Astro Site (Priority: P1)

As a platform engineer or automated build pipeline, I want to execute the Astro Generator on any validated SiteSpec document so that a complete, build-ready Astro project is deterministically generated without human coding or AI hallucination.

**Why this priority**: This is the core proof of concept for the entire SiteSpec vision: proving that a canonical, framework-agnostic website specification alone can drive the complete, deterministic compilation of a production-ready website.

**Independent Test**: Can be tested by running the generator on a validated baseline SiteSpec document (e.g. standard multi-page brochure site with home, about, services, contact), verifying that all Astro files are emitted, and executing `npm run build` inside the generated project to confirm a successful static site build.

**Acceptance Scenarios**:

1. **Given** a validated SiteSpec v1 document representing a brochure-style website, **When** the Astro Generator is invoked, **Then** it produces a complete Astro project directory containing configuration files, layouts, pages, components, design tokens, and metadata.
2. **Given** a generated Astro project directory, **When** standard dependency installation and static build commands (`npm run build` or `astro build`) are executed, **Then** the build completes with exit code 0, emitting static HTML/CSS assets with zero missing component or styling errors.
3. **Given** identical input SiteSpec data, **When** the generator is run multiple times against clean target directories, **Then** all emitted files are byte-for-byte identical (deterministic output).

---

### User Story 2 - Automated Page Routing and Structural Layout Resolution (Priority: P2)

As a site visitor or SEO auditor, I want all pages, nested paths, layouts, and route slugs specified in the SiteSpec document to be correctly mapped into Astro's file-based routing and layout structure so that all pages render their intended layout chrome and content sections.

**Why this priority**: Pages and layouts form the backbone of website navigation and presentation. Without faithful translation of the page tree, the website cannot represent the specified information architecture.

**Independent Test**: Can be tested by generating a site with multiple page types (root home page `"/"`, top-level static page `"/about"`, and nested static page `"/services/consulting"`), verifying the generated `src/pages` file paths, and testing that the emitted pages inherit their respective layout templates (`default`, `landing`, or `content`).

**Acceptance Scenarios**:

1. **Given** a SiteSpec with a homepage (`isHome: true`, `slug: "/"`) and static subpages (e.g. `slug: "about"`, `path: "/about"`, and child page `path: "/services/consulting"`), **When** generated, **Then** Astro file routes are created at `src/pages/index.astro`, `src/pages/about.astro`, and `src/pages/services/consulting.astro` (or `src/pages/services/consulting/index.astro`).
2. **Given** a page assigned to a specific page template (e.g., `landing-page` vs `default-marketing`), **When** generated, **Then** the Astro page component imports and wraps its sections within the corresponding Astro layout component in `src/layouts/`.
3. **Given** a page marked as draft or excluded from generation, **When** the generator runs, **Then** it respects publishing policies defined in the specification.

---

### User Story 3 - Automatic Navigation Hierarchy and Linking Generation (Priority: P3)

As a website visitor, I want primary header navigation, utility menus, and footer link columns to be automatically constructed from the SiteSpec navigation tree so that I can traverse the site seamlessly with accurate labels and URLs.

**Why this priority**: Navigation is essential for website usability and user journeys across brochure pages.

**Independent Test**: Can be tested by configuring primary header and footer navigation menus in SiteSpec that reference target `pageId`s and external URLs, generating the site, and verifying that the emitted header and footer components contain the exact link structures, labels, and hierarchy specified.

**Acceptance Scenarios**:

1. **Given** a `navigation` block declaring a `primaryHeader` menu with items linked to `pageId`s, **When** generated, **Then** the header component resolves each `pageId` to its canonical page route and renders accessible navigation links in the declared order.
2. **Given** a nested navigation item with child links (e.g. a dropdown or nested column), **When** generated, **Then** the menu hierarchy renders the parent and child links with appropriate hierarchical markup.
3. **Given** footer navigation declaring multiple link columns and legal links, **When** generated, **Then** the footer component renders the corresponding columns and links accurately.

---

### User Story 4 - Approved Component Registry Assembly and Static Data Binding (Priority: P4)

As a website publisher, I want visual sections on each page to be composed exclusively from an approved, deterministic component registry using the props and static seed data defined in the SiteSpec, so that no arbitrary, unvetted, or hallucinated code is introduced.

**Why this priority**: Enforces constitutional principles: "AI selects components; AI does not invent components" and "Deterministic Generation Over AI Code Generation".

**Independent Test**: Can be tested by creating pages with various canonical components (e.g., `hero-banner`, `feature-grid`, `testimonial-showcase`, `faq-accordion`, `cta-banner`, `split-content`), generating the site, and verifying that each section resolves to a registered Astro component populated with its specified props.

**Acceptance Scenarios**:

1. **Given** a page section referencing a supported component type (e.g., `hero-banner`, `feature-grid`, `faq-accordion`, `cta-banner`, `testimonial-showcase`, `stats-band`), **When** generated, **Then** the generator imports the matching component from the registry into the page and passes all validated static props and bindings.
2. **Given** a component instance referencing an unsupported or unknown component type, **When** the generator executes, **Then** generation fails with a clear, actionable diagnostic identifying the unknown component and location in the spec.
3. **Given** component sections with static seed entries (e.g., list of features or testimonials in `seedEntries` or static props), **When** generated, **Then** the component displays the seed content correctly.

---

### User Story 5 - Design Token Transformation and Styling System (Priority: P5)

As a brand designer or front-end developer, I want all design tokens in the SiteSpec (colors, typography, spacing, border radii, shadows) to compile into standard CSS variables or styling primitives so that the generated site precisely mirrors the specified design system without hardcoded styling hacks.

**Why this priority**: Guarantees visual fidelity and brand adherence while keeping the specification completely framework-agnostic.

**Independent Test**: Can be tested by providing custom palette colors, semantic tokens, font families, and spacing units in `designSystem`, generating the site, and inspecting the generated CSS custom properties file to confirm 1:1 mapping of tokens.

**Acceptance Scenarios**:

1. **Given** semantic color tokens (`backgroundPrimary`, `textPrimary`, `actionPrimary`, etc.) and typography definitions in `designSystem`, **When** generated, **Then** a global design token stylesheet (e.g., `src/styles/tokens.css` or equivalent) is emitted containing corresponding CSS custom properties (`--color-background-primary`, `--font-heading`, etc.).
2. **Given** generated components, **When** rendered, **Then** they consume the semantic CSS variables and design tokens, ensuring consistent typography, color contrast, and spacing across all pages.

---

### User Story 6 - Page Metadata and SEO Generation (Priority: P6)

As a site administrator or SEO specialist, I want each generated page to include its complete metadata (title tags, meta descriptions, canonical URLs, robots directives, and Open Graph tags) so that the website is search-engine ready upon generation.

**Why this priority**: Essential for brochure websites to achieve proper search visibility and social sharing fidelity.

**Independent Test**: Can be tested by declaring specific SEO metadata on pages in SiteSpec, generating the site, and inspecting the generated HTML `<head>` markup to verify all title, meta, canonical, and OG tags match the specification.

**Acceptance Scenarios**:

1. **Given** a page with title `"About Us"`, description `"Learn about our mission"`, and canonical URL settings, **When** generated, **Then** the page's `<head>` includes `<title>About Us | Site Name</title>`, `<meta name="description" content="Learn about our mission">`, and `<link rel="canonical">`.
2. **Given** global site SEO defaults in `site.seo`, **When** an individual page omits specific meta tags, **Then** the page gracefully falls back to the global site defaults.

---

### User Story 7 - Idempotent Regeneration and Workspace Cleanliness (Priority: P7)

As a platform developer, I want to re-run the generator against an updated SiteSpec so that the target Astro project is cleanly updated or regenerated without stale artifacts or manual cleanup steps.

**Why this priority**: Satisfies the constitutional principle of *Regenerable Websites* (`Principle X`) and *Idempotency* (`Principle VII.2`).

**Independent Test**: Can be tested by generating a site, modifying a page title and adding a new page to the SiteSpec, re-running the generator with overwrite/rebuild options, and verifying that the output reflects the new state cleanly without orphaned files.

**Acceptance Scenarios**:

1. **Given** an existing generated Astro project directory, **When** the generator is run again with the same SiteSpec, **Then** the output is identical and no duplicate or corrupted files are created.
2. **Given** a page removed from SiteSpec, **When** the generator regenerates the project, **Then** the removed page is deleted from the output tree so no orphan routes persist.

---

### Edge Cases

- **Special Characters and Reserved Slugs**: How does the generator handle slugs with trailing slashes, leading slashes, uppercase characters, or reserved keywords in Astro (e.g., `404`, `500`, `api`)? Slugs MUST be normalized to standard kebab-case paths, and root `/` MUST map strictly to `index.astro`.
- **Empty or Missing Navigation**: What happens when a SiteSpec omits optional navigation menus or defines an empty menu? The generator MUST render empty or minimal layout chrome without crashing.
- **Deeply Nested Pages**: How are multi-level paths (e.g. `"/services/advisory/financial"`) mapped into the file system? The generator MUST recursively ensure parent directories exist before creating `index.astro` or leaf `.astro` files.
- **Missing Optional Content / Seed Entries**: What happens when a component binds to an entity collection that has zero seed entries? The generator MUST follow the component's specified `emptyState` contract (`hideSection`, `showFallbackMessage`, or `renderStaticPropsOnly`).
- **Colliding Page Paths**: What happens if two pages in the specification resolve to the identical output path? Pre-flight generator validation MUST reject colliding paths before file emission begins.
- **File System Permissions & Existing Non-Generated Files**: What happens if the output directory contains existing custom files? In v1, the generator MUST clearly target a designated output directory and cleanly manage generated files, warning or cleanly replacing generated artifacts without corrupting external directories.

## Requirements *(mandatory)*

### Functional Requirements

#### 1. Architecture & Execution Contracts
- **FR-001**: The system MUST implement the Astro Generator as a dedicated, decoupled package (`packages/astro-generator` or within the platform package workspace).
- **FR-002**: The generator MUST accept as primary input an already-validated SiteSpec v1 document object (or validated AST/IR).
- **FR-003**: The generator MUST operate as a pure, deterministic compiler without unpinned external network calls or AI completions during code emission.
- **FR-004**: The generator MUST support both a programmatic TypeScript/Node.js API (`generateAstroProject(spec, options)`) and a CLI invocation method (`sitespec generate --target astro`).
- **FR-005**: Every generated source file MUST include provenance metadata headers indicating the generating tool, version, and a notice that manual modifications will be overwritten upon regeneration.

#### 2. Page & Route Generation
- **FR-006**: The generator MUST map all static pages in `spec.pages` to corresponding Astro file routes under `src/pages/`.
- **FR-007**: The root page (`isHome: true` or `slug: "/"`) MUST map deterministically to `src/pages/index.astro`.
- **FR-008**: Nested pages (via `parentId` or structured `path`) MUST generate corresponding nested directory structures and Astro page files (e.g. `src/pages/about/team.astro` or `src/pages/about/team/index.astro`).
- **FR-009**: The generator MUST reject or normalize malformed or colliding page paths prior to emission.

#### 3. Layouts & Chrome Generation
- **FR-010**: The generator MUST map `pageTemplates` into corresponding Astro layout components under `src/layouts/` (e.g., `DefaultLayout.astro`, `LandingLayout.astro`).
- **FR-011**: Generated page components MUST import and wrap page contents within their designated layout component.
- **FR-012**: Layouts MUST respect template chrome visibility settings (e.g., toggling header, footer, or breadcrumb display).

#### 4. Component Generation & Approved Registry
- **FR-013**: The generator MUST provide an approved component registry containing production-ready Astro component implementations for all canonical v1 component types:
  - `Hero` (`hero-banner`)
  - `Features` (`feature-grid`)
  - `SplitContent` (`split-content`)
  - `Stats` (`stats-band`)
  - `Testimonials` (`testimonial-showcase`)
  - `FAQ` (`faq-accordion`)
  - `CTA` (`cta-banner`)
  - `ContactForm` / `Form` (`form-section`)
  - `RichText` (`rich-text-block`)
- **FR-014**: The generator MUST NOT synthesize or hallucinate arbitrary component code; all sections MUST map to approved registry components or a designated fallback block.
- **FR-015**: For each section on a page, the generator MUST emit an import and invocation of the registered component, binding the section's validated `props` and static `seedEntries`.
- **FR-016**: If a section references an unknown or unregistered component type, generation MUST fail with a descriptive diagnostic error.

#### 5. Navigation Generation
- **FR-017**: The generator MUST generate reusable Header and Footer components (e.g. `src/components/navigation/Header.astro` and `src/components/navigation/Footer.astro`).
- **FR-018**: Header navigation MUST map menu items from the SiteSpec `primaryHeader` (and `utilityHeader` if present) to accurate URLs and labels.
- **FR-019**: Footer navigation MUST map link columns, copyright notices, and legal links from the SiteSpec `footer` navigation to accurate markup.
- **FR-020**: Navigation items referencing a `pageId` MUST resolve to that page's canonical URL; items with external URLs MUST preserve external `href` and target attributes.

#### 6. Design Tokens & Styling
- **FR-021**: The generator MUST transform `designSystem` tokens (colors, typography, spacing, border radii, shadows) into standard CSS custom properties.
- **FR-022**: The generator MUST emit a global styling file (e.g. `src/styles/tokens.css` or `src/styles/global.css`) containing the generated CSS variables.
- **FR-023**: Emitted registry components MUST utilize these CSS variables so that changing tokens in the SiteSpec changes the visual appearance without altering component code.
- **FR-024**: Typography configurations (font families, scale) MUST emit appropriate font declarations and web font or system font fallback stacks.

#### 7. Metadata & SEO
- **FR-025**: The generator MUST emit a reusable `<BaseHead />` or SEO metadata component injected into all layouts.
- **FR-026**: Page-level `<title>` and `<meta name="description">` tags MUST be generated from page `seo` settings, falling back to site-level defaults.
- **FR-027**: Canonical URL tags (`<link rel="canonical" href="...">`) and Open Graph baseline tags MUST be emitted for every page.

#### 8. Project Structure & Build Output
- **FR-028**: The generator MUST emit a complete, self-contained Astro project directory containing:
  - `package.json` with required Astro dependencies and build scripts
  - `astro.config.mjs` configured for static output (`output: 'static'`)
  - `tsconfig.json` configured for Astro and TypeScript
  - `src/pages/` containing all generated routes
  - `src/layouts/` containing template layouts
  - `src/components/` containing registry components and navigation blocks
  - `src/styles/` containing global design tokens and styles
  - `public/` containing static placeholder assets or copied brand assets
- **FR-029**: The generated project MUST be build-ready: running `npm install && npm run build` (or `pnpm`/`bun` equivalent) inside the generated directory MUST succeed without manual intervention.

#### 9. Regeneration & Idempotency
- **FR-030**: Running the generator against an existing output directory MUST cleanly overwrite or synchronize generated files so that deleted pages in the spec are removed and modified pages are updated.
- **FR-031**: Running the generator multiple times with identical inputs MUST produce byte-for-byte identical output.

### Key Entities *(include if feature involves data)*

- **AstroGeneratorOptions**: Configuration options passed to the generator (target output directory, project name, overwrite policy, formatting preferences).
- **ComponentRegistry**: The static catalog of supported Astro component definitions, their required props schema, and template mappings.
- **GeneratedProjectManifest**: An inventory of all files emitted during generation, including file paths, content hashes, and generation timestamp.
- **ResolvedRoute**: Internal mapping of a SiteSpec `pageId` to its canonical URL path and corresponding physical Astro file path (e.g., `page-home` → `/` → `src/pages/index.astro`).
- **ResolvedTokenSet**: Flattened dictionary of design tokens mapped to CSS variable names and values (e.g., `colors.semantic.actionPrimary` → `--color-action-primary: #0066cc`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of validated brochure-style SiteSpec test fixtures compile to complete Astro projects without manual intervention.
- **SC-002**: 100% of generated Astro projects compile successfully with `astro build` / `npm run build` with zero errors.
- **SC-003**: 100% of pages defined in the input SiteSpec exist as valid, routable HTML pages in the static build output.
- **SC-004**: 100% byte-for-byte reproducibility: re-running the generator with the same specification produces identical file trees and file contents.
- **SC-005**: 100% of design tokens declared in `designSystem` are mapped to CSS custom properties in the generated styling assets.
- **SC-006**: End-to-end generation execution takes under 5 seconds for a 20-page brochure website.
- **SC-007**: Automated test suite achieves at least 90% code coverage across the generator core and component registry mappers.

## Assumptions

- **Scope Boundary (v1)**: Astro Generator v1 focuses exclusively on static brochure websites. Dynamic CMS fetching, WordPress/ACF sync, GraphQL queries, and server-side rendering (SSR) are explicitly deferred to subsequent phases.
- **Asset Handling**: Brand assets (logos, images) defined in the spec can use public URLs or static placeholder assets in `public/` during v1 generation.
- **Component Registry**: The v1 component registry is statically bundled with the generator package; dynamic third-party component plugins are out of scope for v1.
- **Input Validation**: The generator assumes the input SiteSpec document has already passed SiteSpec Validation Engine checks (`@sitespec/validator`).
- **Package Placement**: The generator will be implemented as a dedicated package `packages/astro-generator` (or organized under the monorepo workspace) with clear boundaries from the validation and schema packages.

