# Research: In-Context Visual Editing & Inspector Binding (Feature 034)

## Problem Statement
SiteSpec compiles specifications (`sitespec.yaml`) into full static/SSR Astro or Next.js applications, and SiteSpec Studio renders the preview in an iframe. Currently, users lack visual affordance to identify which component is which, and must manually navigate YAML to edit text, inspect props, switch component variants, or reorder page sections.

## Key Technical Decisions & Rationale

### 1. Canvas-to-Studio Communication Bridge
- **Decision**: Bi-directional PostMessage RPC Protocol with origin and payload type validation (`sitespec:canvas:*` / `sitespec:studio:*`).
- **Rationale**:
  - The preview iframe may be running on a different port (e.g. Astro on `http://localhost:4321` while Studio runs on `http://localhost:8979`).
  - PostMessage is the standard, secure, low-latency browser API for frame communication.
  - Requires zero external dependencies or server polling.
- **Alternatives Considered**:
  - *WebSocket relay via Studio Server*: Over-engineered for client-to-iframe communication in the same browser window; introduces latency and connection lifecycle complexities.
  - *Direct DOM manipulation (`iframe.contentWindow.document`)*: Fails when ports differ due to cross-origin browser sandbox restrictions.

### 2. Component Instrumentation in Generator Templates
- **Decision**: Inject data attributes (`data-sitespec-node`, `data-sitespec-id`, `data-sitespec-type`, `data-sitespec-variant`) into root elements of Astro & Next.js component templates during development/generator builds.
- **Rationale**:
  - Minimal footprint: only adds small attributes.
  - Declarative: makes elements immediately discoverable via `document.elementFromPoint` or standard pointer events.
  - Strippable during production static builds if desired.
- **Alternatives Considered**:
  - *Babel/AST transform plugin*: Overly complex to maintain across Astro `.astro` files and React TSX. Direct template props in generator templates are much simpler and 100% deterministic.

### 3. Canvas Runtime Overlay Engine
- **Decision**: A lightweight, zero-dependency browser script injected into the preview window (`preview-bridge.js`) that attaches `pointermove` and `click` listeners.
- **Rationale**:
  - Handles hovering by drawing an SVG or CSS overlay highlight directly over the target element.
  - Detects closest parent with `[data-sitespec-node]`.
  - Sends `{ type: 'sitespec:canvas:select', node: 'pages.home.sections.hero-1', rect: {...} }` to parent window.
- **Alternatives Considered**:
  - *Drawing overlay in parent window over iframe*: Difficult to keep in sync during iframe scrolling, CSS transforms, and viewport zooming. Injecting overlay inside the iframe provides pixel-perfect alignment.

### 4. Non-Destructive YAML Node Mutation
- **Decision**: Use `yaml` npm package (`YAML.parseDocument`) to modify the document AST and write back with preserved comments and whitespace.
- **Rationale**:
  - Standard JSON serialization loses comments, line ordering, and YAML styling.
  - `yaml` Document API (`doc.getIn(path)`, `doc.setIn(path, val)`) allows in-place mutation of specific keys (`doc.setIn(['pages', 'home', 'sections', 0, 'content', 'headline'], 'New Headline')`) while keeping formatting completely intact.
- **Alternatives Considered**:
  - *Regex string replacement*: Highly fragile with nested YAML indentation.
  - *Full re-serialization with `YAML.stringify`*: Discards comments and reshuffles node order.

### 5. Live Refresh Strategy
- **Decision**: Trigger file system update on `sitespec.yaml` + trigger Astro Vite HMR or dispatch a canvas refresh message (`sitespec:studio:reload`).
- **Rationale**:
  - Astro's dev server watches filesystem or integration triggers. Writing `sitespec.yaml` updates the spec source of truth.
  - Studio can also send a soft reload message to the iframe to re-render without tearing down dev state.

## Summary of Chosen Technologies
- **Runtime**: Node.js 20+ (ESM), TypeScript 5+
- **Frontend**: Vanilla ES modules inside Studio iframe & Studio web client (no heavy frontend framework needed)
- **YAML Manipulation**: `yaml` package AST parser (`YAML.parseDocument`)
- **Testing**: Vitest for unit & integration testing of node manipulation and API endpoints
