# Feature 030: Real-Time Payload Live Preview & PostMessage Handshake

## Overview
Connect the Astro frontend and Payload CMS 3.x with a zero-reload, real-time live preview editing experience. As content authors edit fields, blocks, or order in Payload Admin, updates are streamed via `postMessage` directly into the Astro preview iframe, updating the rendered blocks instantaneously without full page flushes or cache invalidation lag.

## User Scenarios & Requirements

### User Story 1: Instant Keystroke Live Preview (Priority: High)
As a content editor writing page copy or configuring blocks in Payload Admin (`/admin`),
I want to see my text changes, CTA label adjustments, and image selections reflected immediately inside the preview panel,
So that I can verify the visual layout and responsive typography in real-time.

- **Acceptance Criteria**:
  - Provide a lightweight Astro client script (`LivePreviewListener.astro`) embedded in development and preview modes.
  - Implement bidirectional window communication subscribing to Payload's live preview postMessage events (`type: 'payload-live-preview'`).
  - When a message arrives matching the active page document, the client-side dispatcher updates the corresponding DOM blocks reactively.

### User Story 2: Live Block Addition & Reordering (Priority: High)
As an editor adding a new section (e.g. adding a Testimonial block or moving Pricing above Features) in the Pages collection,
I want the preview iframe to dynamically reorder and render the newly inserted block,
So that I can compose pages visually with confidence.

- **Acceptance Criteria**:
  - The client dispatcher parses the incoming `layout` block array from Payload.
  - If a block is added, deleted, or reordered, the DOM accurately reflects the new block sequence.
  - Gracefully fallback to server-rendered initial state if JavaScript is disabled or outside an iframe context.

### User Story 3: Visual Click-to-Edit Deep Linking (Priority: Medium)
As an editor viewing the preview frame in SiteSpec Studio or Payload Admin,
I want to hover over a section and see a subtle indicator, with option to focus that block in the admin form,
So that I can jump directly to editing that specific section.

- **Acceptance Criteria**:
  - Blocks rendered in preview mode output data attributes (e.g. `data-block-id`, `data-block-type`).
  - Clicking a section in preview sends a focus message to the parent Payload window or displays an admin shortcut pill.

## Functional Requirements
- **FR-01**: Emit `LivePreviewListener.astro` into `src/components/preview/` during Astro generation when CMS is enabled.
- **FR-02**: Embed `LivePreviewListener` in `DefaultLayout.astro` and `LandingLayout.astro` guarded by `import.meta.env.DEV` or `?preview=true` query param.
- **FR-03**: Wrap `BlockDispatcher.astro` container with `#sitespec-blocks-container` and individual blocks with `data-block-index` for deterministic live DOM patching.
- **FR-04**: Ensure security: validate message origins to match `PAYLOAD_PUBLIC_SERVER_URL` or `window.location.origin` (port 3000 / localhost).

## Success Metrics
- 100% test coverage across preview subscription and dispatcher modules.
- Keystroke-to-screen latency < 50ms in the preview iframe.
- Zero extra dependencies added to the production client bundle (listener code tree-shaken in production builds).
