# Implementation Plan - Feature 030: Real-Time Payload Live Preview & PostMessage Handshake

## Architecture Overview
Payload CMS 3.x Live Preview works by running an `iframe` pointing to the frontend URL (e.g., `http://localhost:4321/` or `http://localhost:4321/product`). As form inputs change, Payload's client sends `window.postMessage` to the child iframe with the updated document data.

In Astro (which is server-rendered by default), we bridge this by injecting a tiny client-side controller (`LivePreviewListener.astro`) into the layout during preview/dev mode. When messages arrive, it maps the updated block array and surgically refreshes the layout without triggering full browser reloads.

## Technical Components

### 1. Client-Side Live Preview Listener
- File: `packages/astro-generator/src/interactive/templates/live-preview-listener.ts`
  - Listens for `message` events from `window.parent`.
  - Filters for valid origins (e.g. `localhost:3000` or configured CMS origin).
  - Handles Payload document payloads: updates title, meta, and block contents in the live DOM.

### 2. Block Dispatcher Container Markup
- Update `packages/astro-generator/src/interactive/templates/block-dispatcher.ts`:
  - Wrap block components with `<div data-sitespec-block={bType} data-block-id={block.id || idx}>`.
  - Provide an identifiable root element `<div id="sitespec-blocks-root">` so the client script can re-render or patch block nodes.

### 3. Layout Integration
- Update `DefaultLayout.astro.template`, `LandingLayout.astro.template`, and `ContentLayout.astro.template`:
  - Conditionally inject `<LivePreviewListener serverUrl={cmsUrl} />` when in DEV mode or when `?preview=true` is present.

### 4. Workspace Sync & Tests
- Add unit test in `packages/astro-generator/tests/preview-live.test.ts`.
- Update `my-headless-corp/apps/web` with the live preview controller.
