# Feature Specification: Automated CMS Design System & Admin Styling Synchronization

**Feature Branch**: `feature/019-cms-styling`  
**Feature Number**: `019`  
**Created**: 2026-11-15  
**Status**: Draft  
**Input**: User description: "Each of the chosen CMS has it's own design and styling. When the site spins up an instance, ensure the CMS is fully styled."

---

## 1. Executive Summary

When a developer or client spins up a website instance (via `sitespec spin` or dedicated CMS adapters), the generated CMS admin interface currently defaults to raw, unbranded, or generic vendor styles. 

**Feature 019** establishes the **CMS Admin Theming & Styling Engine**: an automated compiler subsystem that projects the canonical SiteSpec `designSystem` (brand name, primary/secondary action colors, semantic dark/light tokens, typography, and logos/favicons) directly into target CMS administrative interfaces upon scaffolding.

Supported CMS adapters:
1. **Payload CMS 3.x (`@sitespec/payload-adapter`)**: Compiles custom SCSS/CSS design tokens into `src/app/(payload)/custom.scss`, injects brand logos/icons in `payload.config.ts` (`admin.components.graphics.Logo`, `Icon`), and sets brand title and favicon.
2. **Sanity Studio (`@sitespec/sanity-adapter`)**: Compiles Studio theme plugins (`sanity.config.ts`) with custom CSS variables matching brand palette and studio title.
3. **WordPress / Headless WP (`@sitespec/wordpress-adapter`)**: Emits admin login/dashboard branding styling functions in `functions.php` / mu-plugins.

---

## 2. User Scenarios & Testing *(mandatory)*

### User Story 1 - Brand-Cohesive Payload CMS Admin Interface (Priority: P1)

As a business stakeholder or editor logging into the generated Payload CMS for the first time,  
I want the login screen, navigation bar, accent buttons, and dashboard header to reflect my brand's colors and company identity,  
So that the content editing experience feels like a custom, unified product rather than a generic boilerplate tool.

**Why this priority**: Immediate visual brand consistency directly builds user trust and makes the headless monorepo experience feel complete out-of-the-box.

**Independent Test**: Generate a Payload CMS app with `spec.site.name = "Veridian Peak"` and primary color `#0f766e`. Start dev server and verify:
1. The login screen displays the site brand name and custom SVG logo.
2. The primary buttons and interactive accents use `#0f766e`.
3. The custom stylesheet `src/app/(payload)/custom.scss` is generated and linked.

**Acceptance Scenarios**:
1. **Given** a SiteSpec with `designSystem.colors.semantic.light.actionPrimary = "#0f766e"`, **When** `payloadAdapter.generate(spec, ...)` runs, **Then** `src/app/(payload)/custom.scss` is emitted defining CSS custom properties (`--theme-elevation-500`, `--theme-primary`, `--theme-text-color`).
2. **Given** `payload.config.ts`, **When** inspecting `admin`, **Then** it registers custom brand components (`graphics.Logo`, `graphics.Icon`) and `meta.titleSuffix` matching `spec.site.name`.

---

### User Story 2 - Automated Typography & Theme Token Projection (Priority: P2)

As a frontend and design engineer,  
I want the CMS styling compiler to map fonts and light/dark color tokens from the canonical `designSystem.tokens` without manual CSS tweaking,  
So that changes to the canonical `sitespec.yaml` automatically cascade into both the Astro frontend and the CMS admin panels upon regeneration.

**Why this priority**: Preserves the Single Source of Truth doctrine (Constitution Principle III) by eliminating duplicate design definitions between web and CMS.

**Independent Test**: Modify the brand primary color in `sitespec.yaml` and run `sitespec generate --cms payload`; verify the generated SCSS/CSS tokens in the CMS app update deterministically.

**Acceptance Scenarios**:
1. **Given** dark mode tokens defined in `designSystem.colors.semantic.dark`, **When** CMS styles are emitted, **Then** both light and dark CSS variable overrides are written.
2. **Given** `spec.designSystem.brand.logoUrl` or fallback SVG typography, **When** the logo component is rendered in the CMS header, **Then** it properly displays the brand name or logo asset.

---

### User Story 3 - Extensible CMS Theming Architecture for Sanity & WordPress (Priority: P3)

As a platform maintainer supporting multiple CMS engines,  
I want the theme compiler contract (`CMSThemeCompiler`) to live in `@sitespec/adapter-framework`,  
So that any supported CMS adapter (Payload, Sanity, WordPress) can inherit a unified abstraction for generating its platform-specific styling artifacts.

**Why this priority**: Enforces CMS-Agnostic Design (Constitution Principle V) and Replaceable Adapters (Principle VIII).

**Independent Test**: Call `CMSThemeCompiler.generateTheme(spec, 'payload')` and `CMSThemeCompiler.generateTheme(spec, 'sanity')`; verify each returns adapter-specific file descriptors and styling rules.

**Acceptance Scenarios**:
1. **Given** a spec with brand colors, **When** generating Sanity theme, **Then** it emits studio theme overrides compatible with Sanity Studio v3.
2. **Given** a spec with brand colors, **When** generating Payload theme, **Then** it emits Next.js/Payload v3 SCSS/CSS tokens.

---

## 3. Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: `@sitespec/adapter-framework` MUST export a `CMSThemeCompiler` capable of converting canonical `designSystem` colors, fonts, and brand assets into target-specific styling files.
- **FR-002**: `@sitespec/payload-adapter` MUST emit `src/app/(payload)/custom.scss` containing CSS custom property overrides for Payload 3 admin theme variables.
- **FR-003**: `@sitespec/payload-adapter` MUST emit `src/app/(payload)/components/BrandLogo.tsx` and `src/app/(payload)/components/BrandIcon.tsx` rendering brand logos or styled vector typography.
- **FR-004**: Generated `src/app/(payload)/layout.tsx` MUST import `./custom.scss` to activate custom styles across the admin dashboard and login screens.
- **FR-005**: `payload.config.ts` MUST configure:
  - `admin.components.graphics.Logo = './src/app/(payload)/components/BrandLogo'`
  - `admin.components.graphics.Icon = './src/app/(payload)/components/BrandIcon'`
  - `admin.meta.titleSuffix = '- <spec.site.name>'`
  - `admin.meta.favicon = '/favicon.ico'` (or brand asset)
- **FR-006**: The monorepo spin orchestrator (`sitespec spin`) MUST ensure emitted CMS applications include these styling files without requiring manual post-processing.

### Non-Functional & Quality Requirements
- **NFR-001**: Emitted SCSS/CSS files MUST NOT break Payload v3 core layout structure, modals, or navigation responsiveness.
- **NFR-002**: Contrast compliance (WCAG AA 4.5:1) MUST be preserved: text on styled action buttons must automatically resolve to high-contrast white (`#FFFFFF`) or near-black (`#111827`) based on the brand luminance.
- **NFR-003**: 100% test coverage in unit and integration suites; zero regressions in existing test suite.

---

## 4. Success Criteria *(mandatory)*

- **SC-001**: Running `sitespec spin <name> --archetype professional-services --cms payload` generates a CMS app with custom branded login screen, buttons, and dashboard header.
- **SC-002**: Accessing `http://localhost:3000/admin` visually reflects the project's brand identity without generic black/white default styling.
- **SC-003**: All unit tests in `packages/payload-adapter/tests` and monorepo E2E tests pass cleanly.
