# Feature 032: Studio Design System Customizer & Visual Block Composer (Pillar 4)

## Overview
Complete the end-to-end framework by transforming SiteSpec Studio (`localhost:3456`) into an interactive visual design-engineering workbench. Users can tweak design tokens live (brand colors, border radiuses, typography, motion speeds) and compose page layouts using conversational AI prompts or direct UI actions, immediately updating `sitespec.yaml` and triggering hot live-reloads across both Astro and Payload CMS.

## User Scenarios & Requirements

### User Story 1: Live Design Token Customizer (Priority: High)
As a designer or tech lead evaluating brand styling in Studio,
I want an interactive design token sidebar in `localhost:3456` with color pickers, typography selectors, and corner radius sliders,
So that I can refine the visual aesthetic of the site and see the preview frame update instantly without editing YAML manually.

- **Acceptance Criteria**:
  - Add a collapsible "Design Tokens" panel in SiteSpec Studio.
  - Supports live adjustment of `actionPrimary`, `actionSecondary`, `backgroundPrimary`, `radii.lg`, and `typography`.
  - On change, sends a `POST /api/studio/tokens` request to update `sitespec.yaml` and re-emits `tokens.css`.

### User Story 2: Visual Block Composer & Prompt Bar Actions (Priority: High)
As a developer assembling pages,
I want the Studio prompt bar to execute structured layout commands (e.g. "Add a FAQ section to Home", "Set primary color to #0284c7", "Reorder blocks"),
So that the AI co-pilot mutates the specification deterministically and triggers the sync workflow.

- **Acceptance Criteria**:
  - Implement a prompt command interpreter in `src/studio/server.ts` or `src/studio/composer.ts`.
  - Handles block insertion into specific routes in `sitespec.yaml`.
  - Triggers the generator pipeline, re-seeds the Payload database if necessary, and reloads the preview frame.

### User Story 3: Studio Project Hub State Persistence (Priority: Medium)
As an author revisiting the project across development sessions,
I want my customized tokens, active preview route, and dev process states preserved,
So that I can resume editing right where I left off.

- **Acceptance Criteria**:
  - Studio saves editor state (selected device breakpoint, active tab, active route) to `localStorage` or `.sitespec/studio-state.json`.

## Functional Requirements
- **FR-01**: Add `/api/studio/tokens` GET & POST endpoints in `src/studio/server.ts` to read and patch `sitespec.yaml` design tokens.
- **FR-02**: Add `/api/studio/compose` endpoint to interpret layout actions and append new blocks to page specifications.
- **FR-03**: Enhance Studio UI in `src/studio/server.ts` with a visual Design System panel (color swatches, radius controls, active breakpoint toggle).
- **FR-04**: Maintain backward compatibility and ensure `sitespec.yaml` formatting remains valid YAML.

## Success Metrics
- Sub-second roundtrip for design token updates reflected in the live preview.
- 100% test coverage across studio token & composition endpoints.
- Monorepo test suite fully green.
