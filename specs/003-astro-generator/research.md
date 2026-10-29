# Phase 0: Research & Technical Decisions — Astro Generator v1

This document resolves all architectural and technical implementation decisions for **Astro Generator v1**, covering the generator pipeline, component registry, design token compiler, and build verification.

---

## 1. Package Placement & Monorepo Organization

- **Context**: The existing project has a root `package.json` for `@sitespec/core`. We need to house `packages/astro-generator`.
- **Decision**: Configure npm workspaces in root `package.json` with `"workspaces": ["packages/*"]` and place the generator in `packages/astro-generator`.
- **Rationale**: 
  - Strictly preserves `Constitution Principle II, IV, VIII & XI`: `@sitespec/core` remains completely agnostic of Astro; `packages/astro-generator` depends on `@sitespec/core` (or its exported types/validator), not the reverse.
  - Allows independent versioning, cleaner dependency boundaries, and prepares the repo for future adapters (`packages/wordpress-adapter`, `packages/cloudflare-adapter`).
- **Alternatives Considered**:
  - *Keep in `src/generator/astro` inside root*: Rejected because it introduces Astro templates and generation dependencies into the canonical core schema package, violating separation of concerns.

---

## 2. Astro Target Version & Scaffolding Strategy

- **Context**: The generated project needs an Astro configuration, minimal dependencies, and a static output target.
- **Decision**: Target modern **Astro 4.x / 5.x** static mode (`output: 'static'`) with vanilla CSS custom properties (no mandatory Tailwind dependency in v1).
- **Rationale**:
  - `output: 'static'` ensures pure static HTML/CSS brochure emission that builds quickly and deploys anywhere with zero runtime server requirements.
  - Using pure CSS Custom Properties (generated directly from `designSystem` tokens) eliminates complex CSS preprocessor/Tailwind build configurations and reduces generated `package.json` dependencies to just `astro` and `@astrojs/check` (optional).
  - Keeps generation fast, lightweight, and completely deterministic.
- **Alternatives Considered**:
  - *Include Tailwind CSS in generated project*: Rejected for v1 to avoid build step fragility, complex PostCSS configs, and extra devDependencies. Design tokens map naturally to CSS variables (`:root { ... }`), which standard Astro components can use immediately.

---

## 3. Component Registry Strategy: Static Templates vs. Dynamic AST Generation

- **Context**: How should the 10 approved v1 components (`Hero`, `FeatureGrid`, `Services`, `SplitContent`, `Stats`, `Testimonials`, `FAQ`, `CTA`, `ContactForm`, `RichText`) be generated and bundled?
- **Decision**: Use a **Pre-Authored Static Component Registry** stored as `.astro` component templates inside `packages/astro-generator/src/registry/templates/`.
- **Rationale**:
  - Satisfies `Constitution Principle VI` ("Deterministic Generation Over AI Code Generation") and the guiding rule: *"AI selects components. AI does not invent components."*
  - The generator copies/emits the approved, tested Astro components directly into `src/components/registry/` of the generated site and renders `<Hero {...props} />` inside each page.
  - Pre-authored components guarantee WCAG AA accessibility, semantic HTML5 tags, and correct design token variable usage out-of-the-box.
- **Alternatives Considered**:
  - *Generate component `.astro` code dynamically with code strings or AST compilers*: Fragile, difficult to maintain, and prone to syntax errors.
  - *Publish components as an external npm package*: Overcomplicates local testing and offline builds; embedding approved templates directly into the generator package makes the generator self-contained.

---

## 4. Design Token Transformation Strategy

- **Context**: How should SiteSpec `designSystem` tokens be translated into Astro styling?
- **Decision**: Compile `designSystem` into a single, comprehensive `src/styles/tokens.css` file containing CSS custom properties under `:root` (and optionally `[data-theme="dark"]`):
  - **Colors**: `--color-bg-primary`, `--color-bg-secondary`, `--color-text-primary`, `--color-action-primary`, etc.
  - **Typography**: `--font-heading`, `--font-body`, `--text-xs`, `--text-base`, `--text-4xl`, `--line-height-heading`, etc.
  - **Spacing**: `--space-none`, `--space-xs`, `--space-md`, `--space-xl`, `--container-max-width`, etc.
  - **Radii & Shadows**: `--radius-sm`, `--radius-md`, `--shadow-sm`, `--shadow-lg`, etc.
- **Rationale**:
  - Standard CSS variables work natively in all modern browsers and Astro with zero build configuration.
  - Components reference `var(--color-action-primary)` directly. Swapping a SiteSpec theme instantly restyles the entire generated website without altering component code.
- **Alternatives Considered**:
  - *CSS Modules or CSS-in-JS*: Adds framework lock-in and compilation overhead.

---

## 5. Page and Layout Composition Model

- **Context**: How does a SiteSpec page definition translate into an Astro page?
- **Decision**:
  - Each page in `spec.pages` generates a file under `src/pages/` according to its slug/path (e.g., `slug: "/"` → `src/pages/index.astro`, `slug: "about"` → `src/pages/about.astro`, `path: "/services/consulting"` → `src/pages/services/consulting.astro`).
  - The generated `.astro` page imports its assigned layout (`import Layout from '../layouts/DefaultLayout.astro'`) and the required registry components.
  - In the Astro frontmatter (`---`), the page embeds the resolved section props (from static props and seed entries).
  - In the template body, it renders the layout wrapping the ordered section components:
    ```astro
    ---
    import Layout from '../layouts/DefaultLayout.astro';
    import Hero from '../components/registry/Hero.astro';
    import FeatureGrid from '../components/registry/FeatureGrid.astro';
    import { pageData } from '../data/page-about.json'; // or inlined frontmatter props
    ---
    <Layout title={pageData.title} description={pageData.description}>
      <Hero {...pageData.sections['home-hero']} />
      <FeatureGrid {...pageData.sections['features']} />
    </Layout>
    ```
- **Rationale**:
  - Extremely idiomatic Astro architecture: clean separation of data (props) and presentation (Astro components).
  - Inspectable, readable code that any developer can understand and verify.

---

## 6. Navigation Generation

- **Context**: How to render Header and Footer menus from `spec.navigation`?
- **Decision**:
  - Compile `spec.navigation` into structured navigation data (`src/data/navigation.json` or embedded in `Header.astro` / `Footer.astro`).
  - Resolve every `pageId` in navigation links to its actual URL path using the route mapping table.
  - Provide accessible, mobile-responsive `Header.astro` and `Footer.astro` layout components that render semantic `<header>`, `<nav>`, and `<footer>` elements.
- **Rationale**:
  - Avoids broken links by programmatically ensuring navigation paths match generated page routes.

---

## 7. Regeneration & Idempotency Rules

- **Context**: How does the generator handle repeated runs or changed specifications?
- **Decision**:
  - The generator targets an output directory (e.g. `./dist/generated-site` or `--out-dir`).
  - In v1, regeneration operates with an overwrite policy: all generated source files in `src/pages`, `src/layouts`, `src/components`, `src/styles`, and config files are re-emitted or synchronized deterministically.
  - An emitted manifest file (`.sitespec-manifest.json`) tracks all generated files; on regeneration, any file previously generated but no longer present in the updated spec is deleted to prevent orphan routes.
- **Rationale**:
  - Strictly preserves `Constitution Principle X` ("Regenerable Websites") and `Principle III` ("Single Source of Truth").
  - Ensures clean state transitions when pages are renamed or deleted in SiteSpec.

---

## 8. Verification & Build Testing

- **Context**: How do we guarantee generated sites actually build?
- **Decision**:
  - Include an automated integration test in Vitest that runs `generateAstroSite(veridianPeakSpec, { outDir })` and immediately executes `npm run build` (or `astro build`) in that directory, asserting exit code 0 and verifying that `dist/index.html` and other page files are emitted.
- **Rationale**:
  - Closes the loop on the user's primary acceptance criterion: `SiteSpec ──▶ Generate ──▶ Astro Website ──▶ npm run build ✅`.

