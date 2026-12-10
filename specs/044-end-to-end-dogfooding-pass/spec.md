# Feature Specification: End-to-End 7-Stage Dogfooding Pass & Zero-Gap Studio Authoring

**Feature Branch**: `044-end-to-end-dogfooding-pass`  
**Created**: 2026-12-10  
**Status**: Active  
**Input**: Sequence item 3 of 5 — Audit a real blank project from Stage 1 (**Brief**) through Stage 7 (**Publish**) purely in the Studio UI, closing every remaining hidden `TODO:` placeholder, SEO warning trap, and missing stage control so a novice reaches `7 of 7` Approved & Published with zero raw YAML edits.

## Findings from Blank-Project Audit (`src/templates/research-first.sitespec.yaml`)

1. **Brief stage hidden placeholders**: `metadata.authors[0].name`, `metadata.description`, `site.seo.defaultDescription`, `business.brandVoice.tone`, and `business.brandVoice.styleGuidelines` all start with `TODO:` placeholders yet had no dedicated form inputs in Studio.
2. **Research stage hidden placeholder**: `research.sources[*].participants` starts with `"TODO: names and roles"` yet was omitted from the Research Sources editor.
3. **Structure stage hidden placeholder**: `research.iaRationale` starts with `"TODO: Why the pages below, in this order, follow from the findings above."` yet had no dedicated input on Stage 3 (**Structure**).
4. **Build stage hidden SEO placeholders & 50–160 char warning trap**: Every starter page (`Home`, `Contact`, `Privacy Policy`) has `seo.description: "TODO: ..."` and triggers `VAL-CON-007` warnings outside 50–160 characters, yet neither Structure nor Build exposed `page.seo.title` / `page.seo.description` with a live character-count indicator.
5. **Review & approve stage direct sign-off**: Stage 6 (**Review & approve**) showed the traceability metrics card, but the sign-off form only appeared in the top Next Step banner rather than directly inside Stage 6 alongside any remaining validation warnings/errors.

## Requirements

- **FR-001**: `buildProjectModel` MUST expose the full fields needed for zero-gap authoring: `brief.authorName`, `brief.projectDescription`, `brief.defaultSeoDescription`, `brief.brandVoiceTone`, `brief.brandVoiceGuidelines`; `research.iaRationale` and `research.sources[*].participants`; `research.pages[*].seoTitle` and `research.pages[*].seoDescription`; and `reviewSummary.diagnostics` (actual warning/error messages).
- **FR-002**: Stage 1 (**Brief**) MUST allow editing `authorName`, `projectDescription`, `defaultSeoDescription`, `brandVoiceTone`, and `brandVoiceGuidelines` with `TODO:` auto-clear on focus.
- **FR-003**: Stage 2 (**Research**) MUST allow editing `participants` on every Research Source card with `TODO:` auto-clear on focus.
- **FR-004**: Stage 3 (**Structure**) MUST include an **Information architecture rationale (`iaRationale`)** editor card with `TODO:` auto-clear on focus.
- **FR-005**: Stage 5 (**Build**) MUST include per-page **SEO title & meta description** editing with a live `50–160 chars` indicator and `TODO:` auto-clear on focus.
- **FR-006**: Stage 6 (**Review & approve**) MUST show any open validation errors/warnings directly in the summary card AND provide an inline **Sign-off & approval** panel right inside Stage 6.
- **FR-007**: A real Chromium Playwright E2E test MUST take a brand-new blank project created in Studio all the way from `0 of 7` → Stage 1 → Stage 2 → Stage 3 → Stage 4 → Stage 5 → Stage 6 (**Record sign-off**) → Stage 7 (**Generate approved site**) using ONLY the Studio stage editors (zero raw YAML edits, zero `Next step` fallback required for hidden fields), asserting `7 of 7` stages complete, `0` placeholders, `0` validation warnings/errors, and a clean generated Astro site with the brand's real name and design tokens.
