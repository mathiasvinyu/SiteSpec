# Implementation Plan - Feature 032: Studio Design System Customizer & Visual Block Composer

## Architecture Overview
SiteSpec Studio runs a Node.js server (`src/studio/server.ts`) hosting the interactive Project Hub at `http://localhost:3456`.
In Feature 032, we add:
1. **Design Token Management Endpoints**:
   - `GET /api/studio/tokens`: Reads current `designSystem` tokens from `sitespec.yaml`.
   - `POST /api/studio/tokens`: Updates `sitespec.yaml`, recompiles `tokens.css` into `apps/web/src/styles/tokens.css`, and notifies the preview iframe via postMessage.
2. **Visual Block Composer Endpoint**:
   - `POST /api/studio/compose`: Appends or mutates sections in routes defined in `sitespec.yaml`.
3. **Studio Front-end UI Extensions**:
   - Add a sliding "Design Tokens" drawer with intuitive color pickers and sliders.
   - Wire the bottom AI Prompt Bar to dispatch commands to `/api/studio/compose`.

## Technical Components

### 1. Token Modifier (`src/studio/token-modifier.ts`)
- Safely reads and updates YAML nodes for:
  - `colors.semantic.light.actionPrimary`
  - `colors.semantic.light.actionSecondary`
  - `colors.semantic.light.backgroundPrimary`
  - `effects.radii.lg`
- Re-runs `resolveTokensToCss` and writes directly to `apps/web/src/styles/tokens.css`.

### 2. Studio Server API Routes (`src/studio/server.ts`)
- Expose `/api/studio/tokens` (GET, POST).
- Expose `/api/studio/compose` (POST).

### 3. Studio UI Elevation
- Inject interactive sidebar modal and JavaScript listeners into the Studio HTML payload returned by `startStudioServer`.

### 4. Tests & Quality
- Add unit test suite in `tests/unit/studio-composer.test.ts`.
- Verify full test suite.
