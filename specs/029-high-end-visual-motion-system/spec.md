# Feature 029: High-End Visual Registry & Motion System

## Overview
Elevate SiteSpec generated websites to elite, award-winning visual and interaction quality (Awwwards/Linear-level craft). This feature introduces fluid CSS/WAAPI motion tokens, atmospheric glassmorphism/gradient lighting, dark/light theme switching without layout shift, and refined responsive typography across the 15 registry components.

## User Scenarios & Requirements

### User Story 1: Fluid Motion & Micro-Interactions (Priority: High)
As a visitor exploring a SiteSpec-generated website,
I want smooth scroll-driven entries, card hover physics, and sticky navigation transitions,
So that the website feels premium, polished, and responsive to interaction.

- **Acceptance Criteria**:
  - `sitespec.yaml` supports `motion` tokens under `designTokens` (e.g. `durations`, `easings`, and section animation variants: `fade-up`, `stagger-cards`, `scale-in`).
  - Standardized lightweight motion utilities integrated into Astro base layout and global styles with zero runtime overhead (pure CSS + optional View Transitions).
  - Registry components (`Hero`, `FeatureGrid`, `PricingTable`, `ComparisonMatrix`, `CTA`) incorporate graceful entry animations and micro-interactions.

### User Story 2: Atmospheric Lighting & Surface Tokens (Priority: High)
As a brand designer or developer configuring SiteSpec,
I want modern surface treatments like ambient mesh gradients, subtle backdrop-blur glass panels, and border glows,
So that sections don't look flat or like generic Bootstrap/Tailwind starter blocks.

- **Acceptance Criteria**:
  - Add atmospheric surface tokens: `ambientGradient`, `surfaceGlass`, `borderGlow`, `shadowElevated`.
  - Dark/Light mode theme switching token support with smooth CSS custom properties transition.
  - Cards, modals, and sticky headers apply high-contrast border and blur effects.

### User Story 3: Visual Polish Across All 15 Registry Components (Priority: High)
As a content consumer and editor,
I want all 15 registry blocks to reflect modern typographic scale, refined badge styles, and consistent spacing,
So that any layout assembled in Payload CMS looks cohesive and bespoke out of the box.

- **Acceptance Criteria**:
  - Audit and polish: `Hero`, `Stats`, `FeatureGrid`, `PricingTable`, `FAQ`, `LogoTicker`, `ProcessSteps`, `ComparisonMatrix`, `TeamGrid`, `ContactForm`, `SplitContent`, `MediaGallery`, `RichText`, `CTA`, `Testimonials`.
  - Icon rendering support: Lucide-compatible SVG rendering in feature items, bullet points, and buttons.
  - Zero hydration errors, full responsiveness across mobile (375px), tablet (768px), and wide desktop (1440px).

## Functional Requirements
- **FR-01**: Define motion schema extension in `@sitespec/spec-schema` / `designTokens.motion`.
- **FR-02**: Update `@sitespec/astro-generator` to generate CSS animation keyframes and motion utility classes into `styles/global.css`.
- **FR-03**: Enhance all 15 Astro registry components with modern CSS variables, fluid responsive typography (`clamp()`), and subtle hover/active states.
- **FR-04**: Add Dark/Light theme toggle component in `DefaultLayout.astro` powered by `data-theme` and `localStorage`.
- **FR-05**: Ensure backward compatibility with existing `sitespec.yaml` files (graceful defaults if `motion` is omitted).

## Success Metrics
- 100% test coverage across updated generator templates.
- Zero external heavy runtime JS dependencies added (no bulky animation libraries like Framer Motion or GSAP needed for standard pages).
- Perfect Lighthouse accessibility and performance scores (>95 on desktop and mobile).
