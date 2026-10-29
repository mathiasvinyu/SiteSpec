# Contract: Approved Component Registry Interface

This contract defines the schema, mapping, and prop interface for the approved Component Registry.

## 1. Approved Canonical Component Types

The v1 registry exclusively implements the following canonical component types:

| SiteSpec `componentType` | Registry Component | Template File | Primary Props |
|---|---|---|---|
| `hero-banner` | `Hero` | `Hero.astro` | `headline`, `subheadline`, `eyebrow`, `primaryCta`, `secondaryCta`, `media` |
| `feature-grid` | `FeatureGrid` | `FeatureGrid.astro` | `eyebrow`, `heading`, `subheading`, `columns`, `items: [{ title, description, icon, cta }]` |
| `split-content` | `SplitContent` | `SplitContent.astro` | `heading`, `body`, `eyebrow`, `media`, `mediaPosition` (`left` \| `right`), `cta` |
| `stats-band` | `Stats` | `Stats.astro` | `heading`, `items: [{ value, label, subtext }]` |
| `testimonial-showcase` | `Testimonials` | `Testimonials.astro` | `heading`, `subheading`, `items: [{ quote, authorName, authorRole, company, rating }]` |
| `faq-accordion` | `FAQ` | `FAQ.astro` | `heading`, `subheading`, `items: [{ question, answer }]` |
| `cta-banner` | `CTA` | `CTA.astro` | `heading`, `subheading`, `primaryCta`, `secondaryCta`, `variant` |
| `form-section` | `ContactForm` | `ContactForm.astro` | `heading`, `subheading`, `formId`, `fields`, `submitLabel` |
| `rich-text-block` | `RichText` | `RichText.astro` | `content` (Markdown string), `proseWidth` |

## 2. Component Interface Rules

1. **Accessibility**: Every component uses semantic HTML tags (`<section>`, `<header>`, `<h2>`, `<nav>`, `<article>`, `<details>`, `<summary>`).
2. **Design Tokens**: Components use CSS variables directly (`var(--color-bg-primary)`, `var(--font-heading)`, `var(--space-section-y)`). No hardcoded inline hex colors or arbitrary pixel font sizes.
3. **Graceful Fallbacks**: If optional props (such as `eyebrow`, `secondaryCta`, or `subheading`) are undefined, components omit the corresponding markup cleanly.
4. **Pure Determinism**: Zero dynamic external network requests or script dependencies at runtime.

