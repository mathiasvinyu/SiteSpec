# Tasks - Feature 030: Real-Time Payload Live Preview & PostMessage Handshake

## Phase 1: Live Preview Client Controller
- [x] Task 1.1: Create `LivePreviewListener.astro` template in `packages/astro-generator/src/interactive/templates/live-preview-listener.ts` handling `postMessage` protocol and origin verification.
- [x] Task 1.2: Update `packages/astro-generator/src/interactive/templates/block-dispatcher.ts` with `#sitespec-blocks-root` and `data-sitespec-block` markers.
- [x] Task 1.3: Update layouts in `packages/astro-generator` to include `LivePreviewListener` in development and preview modes.

## Phase 2: Generation Engine & Adapter Wiring
- [x] Task 2.1: Register `LivePreviewListener.astro` in `packages/astro-generator/src/generator.ts`.
- [x] Task 2.2: Rebuild TypeScript distributions (`@sitespec/astro-generator`).
- [x] Task 2.3: Sync updated components to `my-headless-corp/apps/web`.

## Phase 3: Unit Testing & End-to-End Handshake Verification
- [x] Task 3.1: Add unit tests for Live Preview message decoding and origin verification in `packages/astro-generator/tests/preview-live.test.ts`.
- [x] Task 3.2: Verify full monorepo test suite passes (`vitest`).
