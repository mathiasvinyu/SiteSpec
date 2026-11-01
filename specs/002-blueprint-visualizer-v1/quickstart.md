# Quickstart & Validation Guide: Blueprint Visualizer v1

This guide provides end-to-end steps to run, test, and validate Blueprint Visualizer v1 across all user scenarios.

---

## 1. Prerequisites

- Node.js >= 20.0.0
- Repository packages built:
  ```bash
  npm run build
  ```

---

## 2. Test Execution & Automated Verification

### Run Automated Visualization Tests
Run unit, rendering, and graph layout tests:
```bash
npm run test
```
Targeted test suites to verify:
- Tree layout correctness (`tree-renderer` tests): verifies hierarchical coordinates and nesting.
- Graph layout correctness (`graph-renderer` tests): verifies DAG cycle detection and orthogonal edge routing.
- Lineage & Traceability tests (`sitespec-explorer` tests): verifies end-to-end chain mapping from Business Goals down to SiteSpec sections.
- Large scale stress test: loads a 500-page simulated sitemap and 100-entity content model, asserting layout completion under 2000ms.

---

## 3. Manual Inspection & Walkthrough

### Scenario 1: Launch Interactive Visualizer
Start the local review visualizer on an existing example blueprint or SiteSpec:
```bash
node ./dist/cli/sitespec.js preview examples/veridian-peak-advisory.sitespec.yaml
```
Open `http://localhost:3000` (or specified port):
1. **Architecture View**: Click into "Sitemap Tree" — verify expandable/collapsible nodes, parent-child badge indicators, and navigation tabs.
2. **Content Model View**: Click into "Content Entities" — verify entity relationship graph, field inspector drawer, and taxonomy filter pills.
3. **Traceability View**: Click into "Lineage Traceability" — select a SiteSpec section and observe the upstream path leading back to the Business Goal.
4. **Design Tokens View**: Click into "Design System" — verify live color swatches, typography scale previews, and WCAG contrast ratio chips.
5. **Governance Mode**: Click into "Review & Approval" — verify facet completeness indicators and approval sign-off export.

### Scenario 2: Generate Standalone HTML Review Bundle
Export a completely portable, offline-auditable review bundle:
```bash
node ./dist/cli/sitespec.js export:visualizer examples/veridian-peak-advisory.sitespec.yaml --out dist/review.html
```
Open `dist/review.html` directly in any web browser without an active Node server. All interactive views, tree expansion, and search filtering should function self-contained.

