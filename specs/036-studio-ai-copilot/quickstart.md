# Quickstart Validation Guide: AI Specification Co-Pilot within Studio (Feature 036)

This guide walks through testing the AI Specification Co-Pilot in SiteSpec Studio end-to-end.

## Prerequisites
1. Running Studio server (`pnpm start:studio` or port 8979).
2. An active project workspace with a valid `sitespec.yaml`.

## Validation Scenarios

### Scenario 1: Conversational Prompting & Diff Generation (P1)
1. Open SiteSpec Studio at `http://localhost:8979/`.
2. Locate the "AI Copilot" button in the Studio header or bottom refinement bar.
3. Click the Copilot toggle to expand the Copilot drawer.
4. Type: `"Add a 3-tier pricing table to the home page"` and press Enter.
   - **Verification 1**: The Copilot shows an interactive chat response: `"I've synthesized a standard 3-tier Pricing Table..."`.
   - **Verification 2**: A structured diff card appears inside the chat showing the proposed YAML lines with green addition indicators (`+ id: pricing-1`, `+ type: PricingTable`).

### Scenario 2: One-Click Proposal Acceptance & Canvas Refresh (P2)
1. On the proposal diff card in the Copilot chat, click **"Apply Changes"**.
   - **Verification 1**: A success toast appears: `"Applied proposal to sitespec.yaml"`.
   - **Verification 2**: Open `sitespec.yaml` on disk; verify that the `PricingTable` section is appended to `pages.home.sections` while comments and formatting remain intact.
   - **Verification 3**: The preview canvas updates automatically, rendering the new Pricing Table on screen.

### Scenario 3: Context-Aware Quick Action Chips (P3)
1. In the Copilot chat, observe the quick action chips beneath the assistant message (e.g., `Switch to Dark Palette`, `Add Testimonial Carousel`).
2. Click `"Add Testimonial Carousel"`.
   - **Verification**: The prompt is automatically dispatched and produces a new change proposal diff for the Testimonials component.

## Automated Test Execution

```bash
./node_modules/.bin/vitest run tests/unit/studio-copilot.test.ts
```
