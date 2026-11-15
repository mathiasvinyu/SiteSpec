# Implementation Plan: Visual CMS Live Preview & Draft Mode

**Branch**: `feature/021-visual-cms-preview` | **Date**: 2026-11-15 | **Spec**: [specs/021-visual-cms-preview/spec.md](file:///Volumes/Sandbox/SiteSpec/specs/021-visual-cms-preview/spec.md)

---

## 1. Summary

This feature delivers real-time, in-admin visual previews of Astro websites inside headless CMS interfaces (Payload CMS 3.x, Sanity Studio). Editors will be able to see their edits rendered live in an iframe alongside the editing form without opening separate browser tabs or manually rebuilding.

The core implementation involves:
1. **Payload 3.x `livePreview` Configuration (`@sitespec/payload-adapter`)**:
   - Generates collection URL resolvers inside `payload.config.ts`:
     ```ts
     admin: {
       livePreview: {
         url: ({ data, collectionConfig }) => `${process.env.FRONTEND_URL || 'http://localhost:4321'}/${collectionConfig.slug}/${data.slug || ''}`,
         collections: ['service', 'case-study'],
         breakpoints: [
           { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
           { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
           { label: 'Desktop', name: 'desktop', width: 1280, height: 800 }
         ]
       }
     }
     ```
2. **Astro Preview Endpoints (`@sitespec/astro-generator`)**:
   - Generates `src/pages/api/preview.ts`:
     - Validates `secret` parameter against `PREVIEW_SECRET`.
     - Validates requested `collection` and `slug`.
     - Sets preview cookie (`__sitespec_preview=true`).
     - Redirects to target page.
   - Generates `src/pages/api/exit-preview.ts` to clear preview mode.
3. **Iframe Origin Allowance in Astro Layout**:
   - Configures headers or meta policies allowing iframe embedding from `http://localhost:3000` (CMS origin).

---

## 2. Technical Context

- **Language/Version**: TypeScript 5.5+, Node.js >= 20.0.0
- **Primary Dependencies**: Payload CMS 3.x, Next.js 15, Astro 4.x / 5.x
- **Target Monorepo Packages**:
  - `@sitespec/payload-adapter` (live preview config generation)
  - `@sitespec/astro-generator` (preview API endpoints & layout headers)
- **Testing Framework**: Vitest (Unit & Integration tests)
- **Constraints**:
  - Offline Safety: If Astro is not running, the CMS iframe fails gracefully without locking the browser.
  - Zero Runtime Bloat: Preview API routes are simple HTTP redirect handlers.

---

## 3. Constitution Check

| Principle | Check | Status | Notes |
| :--- | :--- | :---: | :--- |
| **I. The Specification Is The Product** | Are preview URLs derived from canonical routable collections? | **PASS** | Mapped directly from `spec.contentModel.contentTypes` or `spec.site.entities`. |
| **IV & V. Framework & CMS Agnostic** | Is live preview coupled only to one platform? | **PASS** | Standard URL resolution patterns apply to Payload, Sanity iframe views, and WordPress preview hooks. |
| **VI. Deterministic Generation** | Are preview endpoints generated deterministically? | **PASS** | Pure code generation templates. |

---

## 4. Phase 0: Research & Key Design Decisions

See [specs/021-visual-cms-preview/research.md](file:///Volumes/Sandbox/SiteSpec/specs/021-visual-cms-preview/research.md) for detailed findings:
- **Decision 1: Payload 3.x Native Live Preview**:
  Payload 3 has built-in `admin.livePreview` support. It handles split-screen drawer embedding, responsive breakpoint toggling (Mobile/Tablet/Desktop), and postMessage reload triggers natively.
- **Decision 2: Token-Secured Astro API Route**:
  Astro SSR/SSG endpoints can set `Set-Cookie: __sitespec_preview=true; Path=/; SameSite=None; Secure`. For local development, `SameSite=Lax` is supported.

---

## 5. Phase 1: Data Model, Contracts & File Structure

### Artifacts Emitted
```text
specs/021-visual-cms-preview/
├── spec.md               # User requirements & functional criteria
├── plan.md               # Implementation strategy (this document)
├── research.md           # Payload livePreview API research
├── data-model.md         # Preview config data models
├── quickstart.md         # Developer verification guide
└── contracts/
    └── preview.ts        # TypeScript contracts for preview config
```

### Proposed Codebase Changes
1. **`packages/payload-adapter`**:
   - `src/generators/config.ts`: Add `livePreview` configuration with breakpoints and collection resolvers to `buildConfig`.
   - `tests/live-preview.test.ts`: Verify `livePreview` emission.
2. **`packages/astro-generator`**:
   - `src/generators/preview-api.ts`: Emits `src/pages/api/preview.ts` and `src/pages/api/exit-preview.ts`.
   - `src/generator.ts`: Register preview endpoints in generated Astro projects.
   - `tests/preview-api.test.ts`: Verify preview API generation.
3. **`my-headless-corp`**:
   - Apply live preview configuration and test side-by-side editing.

---

## 6. Execution Gates & Validation
- Unit test in `packages/payload-adapter/tests/live-preview.test.ts` verifying `admin.livePreview` emission in `payload.config.ts`.
- Unit test in `packages/astro-generator/tests/preview-api.test.ts` verifying Astro preview API routes.
- Full workspace test suite execution (`pnpm test`) passing with 100% green status.
