# Quickstart & Verification Guide: ACF Adapter v1

## Prerequisites

- Node.js >= 20.0.0
- pnpm / npm workspace installed
- Core packages built (`@sitespec/core`, `@sitespec/validator`)

---

## 1. Quick Verification Run

To verify that the ACF Adapter pipeline transforms a SiteSpec into valid ACF JSON:

```bash
# From workspace root
pnpm --filter @sitespec/acf-adapter test
```

---

## 2. Programmatic Usage Example

```typescript
import { generateACF } from '@sitespec/acf-adapter';
import type { SiteSpec } from '@sitespec/core';

const exampleSpec: SiteSpec = {
  meta: {
    siteSpecVersion: '1.0.0',
    title: 'Consulting Firm',
    domain: 'consulting.example.com',
  },
  content: {
    entities: [
      {
        name: 'service',
        label: 'Service',
        description: 'Professional consulting service',
        fields: [
          {
            name: 'title',
            type: 'text',
            label: 'Service Title',
            required: true,
            maxLength: 100,
          },
          {
            name: 'summary',
            type: 'textarea',
            label: 'Executive Summary',
            required: false,
          },
          {
            name: 'hero_image',
            type: 'image',
            label: 'Hero Image',
            required: true,
          },
          {
            name: 'related_testimonials',
            type: 'relationship',
            label: 'Client Testimonials',
            target: 'testimonial',
            cardinality: 'many',
          },
          {
            name: 'pricing_tiers',
            type: 'repeater',
            label: 'Pricing Tiers',
            fields: [
              { name: 'tier_name', type: 'text', label: 'Tier Name', required: true },
              { name: 'price', type: 'number', label: 'Price (USD)', required: true },
            ],
          },
        ],
      },
    ],
  },
};

const result = await generateACF(exampleSpec, { format: 'json' });

console.log(`Generated ${result.fieldGroups.length} field group(s) across ${result.files.length} file(s).`);
// result.files contains:
// - acf-json/group_sitespec_service.json
```

---

## 3. WordPress Drop-in Import Verification

1. Place generated `acf-json/group_sitespec_service.json` into your WordPress theme or custom plugin under an `acf-json/` directory.
2. In WordPress Admin -> ACF -> Field Groups, ACF will automatically detect and sync `Service Fields`.
3. Open or create a `Service` post type entry; all 5 custom fields (Text, Textarea, Image, Relationship, Repeater) will appear in the edit screen with configured labels, constraints, and instructions.

