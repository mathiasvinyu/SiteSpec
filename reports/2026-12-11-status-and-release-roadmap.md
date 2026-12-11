# SiteSpec Status Assessment & GitHub Release Roadmap

- **Date**: 2026-12-11
- **Branch / Commit**: `main` @ `e4c12be`
- **Latest Tag**: `v1.1.0-beta.1`

---

## 1. Where SiteSpec Stands Today

### Solid & Verified End-to-End
- **Canonical Spec, 3-Stage Validator & Approval Gate**: YAML-first `sitespec.yaml`, schema/reference/WCAG contrast/placeholder validation, cryptographic content hashing, and approval-revocation protection (`VAL-SYN-005` false positives resolved).
- **Complete 7-Stage Studio Workflow** (`Brief -> Research -> Structure -> Design -> Build -> Review -> Publish`): Full browser authoring with zero raw YAML edits required, stage-aware *Next step* card, collapsible stage checklists, collapsible add-item forms, expandable BYOK AI bars, human-friendly card titles + subtle ID chips, 7-stage project reset, and click-to-edit live preview.
- **LocalWP-Style Project Management**: Antigravity-style Start Screen with clickable *Recent projects*, customizable Sites folder (`~/SiteSpec Sites`) with cross-platform native OS **Choose…** folder picker (macOS Finder, Windows FolderBrowserDialog, Linux zenity/kdialog), safe `@sitespec/core` repository isolation, and archive/delete project lifecycle.
- **Cohesive, Accessible Design System**: Tailwind CSS v4 + Plus Jakarta Sans 5-weight scale (16px base), single merged header bar, calm Start Screen mode, sticky stage sidebar, responsive layouts, spinning refresh/sync/audit indicators, and zero browser-native `alert`, `confirm`, or `title` hover tooltips.
- **Optional BYOK AI Assistants**: Quote-verified Research synthesis, Structure sitemap/section proposals, and Build copy drafting (session-only in memory, never written to disk, gated by explicit Accept/Dismiss).
- **Astro + Tailwind Site Generator & Local Release Packaging**: Deterministically compiles approved `sitespec.yaml` into standalone Astro + Tailwind v4 sites across 15 canonical section templates plus Cloudflare/Vercel/Netlify edge configs.
- **Automated Verification**: `pnpm typecheck`, `pnpm build`, Studio Vitest suites (`58/58` Studio + validation suites), and **12/12 real-Chromium Playwright E2E tests** passing.

---

## 2. What Still Needs Doing to Reach Rock-Solid GA

### Must-Do Before Stable / GA (`v1.1.0`)
1. **Full real-world dogfooding pass**: Build 1–2 real client sites purely through Studio (`Start Screen -> 7 stages -> Live Preview -> Release bundle -> npm run build` inside `<project>/site/`) and fix any friction points discovered.
2. **Generated Astro site visual & build audit**: Verify `pnpm install && pnpm build` inside a freshly generated `<project>/site/` renders cleanly and responsively across all 15 canonical components and custom Stage 4 Design tokens.
3. **Standalone distribution & install check**: Test `npx create-sitespec` and global `sitespec studio` outside this monorepo (via `npm pack` into a clean folder) to guarantee zero monorepo-only path assumptions.
4. **GitHub Actions CI**: Run `pnpm typecheck`, `pnpm build`, `pnpm test`, and `pnpm test:browser` automatically on every push and pull request to `main`.

### High-Value Next Enhancements (Post-GA / `v1.2.x`)
- **Markdown Rich-Text Toolbar** for long-form published copy (`rich-text-block` body, `richText` content-model fields, and FAQ answers) — keeps `sitespec.yaml` clean, diffable, and free of raw HTML bloat.
- **Optional BYOK Stage 4 Design Direction Assistant**: Suggest WCAG-checked palettes, font pairings, and hero/section layout variants grounded in Brief & industry.
- **Visual Media/Image Picker & Upload** in Build -> Brand & Media Assets (copying local images into `site/public/images/` and wiring `mediaAssetId`).
- **Streamlined CMS & Deploy Onboarding**: Clearer step-by-step guidance when connecting Payload CMS or publishing prepared bundles to Cloudflare Pages / Vercel / Netlify.

---

## 3. GitHub Release Strategy & Versioning Guide

Standard open-source and product teams combine **Semantic Versioning (`MAJOR.MINOR.PATCH`)** with **pre-release stages** backed by Git tags and GitHub Releases.

### Pre-Release to Stable Progression
*(Note: **Alpha** comes before **Beta**, followed by **Release Candidate**, then **Stable**.)*

| Stage | Tag Example | Meaning | Audience |
| :--- | :--- | :--- | :--- |
| **Alpha** | `v1.0.0-alpha.1` | Early architecture; features and schemas change rapidly; breaking changes expected | Internal / solo author |
| **Beta** | `v1.1.0-beta.2` | End-to-end workflow is feature-complete; actively polishing UX and fixing real-world bugs | Early testers / dogfooding |
| **Release Candidate (RC)** | `v1.1.0-rc.1` | **Feature freeze.** Believed ready to ship; only bug fixes allowed (`rc.2` if a bug is found, otherwise promote to stable) | Final dress rehearsal |
| **Stable (GA)** | `v1.1.0` | First official working release; backwards-compatible guarantees within `1.x` | Public users |

### Continuous Enhancement After `v1.1.0`
- **Patch (`v1.1.1`, `v1.1.2`)**: Bug fixes and minor safe polish (e.g., validator edge cases, CSS fixes). Ship frequently.
- **Minor (`v1.2.0`, `v1.3.0`)**: New backwards-compatible features (e.g., Markdown rich-text toolbar, media uploader, Design AI assistant).
- **Major (`v2.0.0`)**: Breaking changes to the `sitespec.yaml` schema or CLI surface.

### Recommended Next Release Ladder for SiteSpec
1. **After dogfooding pass -> Tag `v1.1.0-beta.2`** (marked *"Set as a pre-release"* on GitHub Releases) capturing all Studio UX, Sites folder + native picker, Start Screen, design-system dialogs, and `VAL-SYN-005` improvements since `v1.1.0-beta.1`.
2. **Feature freeze + standalone install check -> Tag `v1.1.0-rc.1`** (pre-release). Fix only bugs found during final verification.
3. **Clean RC -> Promote to `v1.1.0`** as the official **Latest Release** on GitHub with a `CHANGELOG.md` summary and Studio screenshots.
4. **Ongoing cadence**: Keep `main` always green and shippable, develop features on numbered branches (e.g., `048-markdown-rich-text`), merge to `main`, and cut `v1.1.x` / `v1.2.0` tags on cohesive milestones.
