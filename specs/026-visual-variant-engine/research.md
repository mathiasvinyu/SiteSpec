# Phase 0 Research: Visual Variant Architecture

**Branch**: `feature/026-visual-variant-engine` | **Date**: 2026-11-15

---

## 1. Variant Architecture Decisions

### Decision 1: Single Component vs Multiple Template Files
- **Approach A**: Create separate files for every variant (e.g. `HeroSplit.astro`, `HeroCentered.astro`).
- **Approach B (Selected)**: Keep single canonical components (`Hero.astro`, `FeatureGrid.astro`, `CTA.astro`) that switch structural layout classes via `variant`:
  - Simplifies CMS field schemas (only one `hero` block slug needed with a `variant` select field).
  - Maximizes code reuse for headings, badges, and button sub-elements.
  - Allows instant variant toggling in visual builders without needing to delete and recreate blocks.

### Decision 2: Responsive Bento Layout in Features
- In `FeatureGrid.astro`, when `variant="bento"`:
  - First card spans 2 columns (`col-span-2`) with an enlarged icon and prominent styling.
  - Remaining cards stack symmetrically around it.
  - Fully responsive, collapsing to a single column on mobile screens.

### Decision 3: Backwards Compatibility
- Use default parameters in frontmatter:
  ```typescript
  const { variant = 'split', ...props } = Astro.props;
  ```
- Any legacy SiteSpec blueprint without `variant` functions identically to before.
