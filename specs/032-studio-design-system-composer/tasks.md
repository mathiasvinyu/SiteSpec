# Tasks - Feature 032: Studio Design System Customizer & Visual Block Composer

## Phase 1: Token Modifier & Studio Endpoints
- [x] Task 1.1: Create `src/studio/token-modifier.ts` to parse, update, and emit design token changes to `sitespec.yaml` and `tokens.css`.
- [x] Task 1.2: Add `/api/studio/tokens` GET & POST routes in `src/studio/server.ts`.
- [x] Task 1.3: Add `/api/studio/compose` POST route to support AI block generation and route appending.

## Phase 2: Studio Visual Design Panel & Prompt Bar Integration
- [x] Task 2.1: Add "Design System" sidebar button and sliding inspector panel in `src/studio/server.ts` HTML template.
- [x] Task 2.2: Wire color pickers and sliders to live-patch `--color-action-primary` and preview changes in real time.
- [x] Task 2.3: Wire the bottom AI Prompt Bar to send commands to `/api/studio/compose`.

## Phase 3: Unit Testing & Monorepo Validation
- [x] Task 3.1: Create unit tests in `tests/unit/studio-composer.test.ts`.
- [x] Task 3.2: Rebuild project and execute `vitest` suite.
