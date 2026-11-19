# Quickstart Validation Guide: In-Context Visual Editing (Feature 034)

This guide walks through verifying the In-Context Visual Inspector and click-to-edit canvas in SiteSpec Studio end-to-end.

## Prerequisites

1. Active project with a valid `sitespec.yaml` (e.g. `my-demo-site` or `tmp/test-project-1`).
2. Studio server dependencies installed.

## Validation Scenarios

### Scenario 1: Studio Preview Element Selection (P1)
1. Launch SiteSpec Studio:
   ```bash
   pnpm start:studio
   ```
2. Navigate to `http://localhost:8979/` in your browser.
3. Open the "Live Preview" or "Design Composer" tab.
4. Hover your cursor over the **Hero** section in the preview canvas.
   - **Verification**: Notice a bright blue hover outline and badge `Hero (hero-1)` displaying at the top left of the element.
5. Click on the section.
   - **Verification**: The outline turns solid/active, and the **Inspector Drawer** smoothly slides in from the right edge of Studio, showing properties for `Hero (hero-1)`.

### Scenario 2: Inline Content Mutation & Live Sync (P2)
1. With the Hero section selected in the Inspector Drawer, locate the "Headline" text input field.
2. Change the text to `"Revolutionary Specification Platform"`.
3. Press `Tab` or click outside the field to trigger blur/auto-save.
   - **Verification 1**: A subtle toast notification `"Saved to sitespec.yaml"` appears.
   - **Verification 2**: Inspect `sitespec.yaml` on disk; verify that `pages.home.sections[0].content.headline` has been updated with the new text while comments and formatting are preserved.
   - **Verification 3**: The preview canvas updates and displays the new headline.

### Scenario 3: Variant Switching & Section Reordering (P3)
1. In the Inspector Drawer, locate the "Visual Variant" dropdown.
2. Select an alternative variant (e.g. `"split-image-left"`).
   - **Verification**: The layout adapts to the selected variant immediately.
3. Click the "Move Down" button on the Hero section.
   - **Verification**: The Hero section swaps positions with the adjacent section below it, both in `sitespec.yaml` and on the visual canvas.

## Automated Test Execution

To execute the unit and integration tests covering the postMessage bridge, node pointer resolution, and non-destructive YAML node editing:

```bash
./node_modules/.bin/vitest run tests/unit/node-mutator.test.ts tests/unit/in-context-inspector.test.ts
```
