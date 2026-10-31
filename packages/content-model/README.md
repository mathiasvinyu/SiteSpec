# @sitespec/content-model

Content Model Engine v1 transforms approved `BusinessProfile` and `ArchitectureBlueprint` specifications into canonical `ContentModelBlueprint` artifacts.

## Overview

- **Entity Planning**: Identifies domain entities (Services, Team Members, Testimonials, FAQs, Locations, Case Studies) based on business offerings and architectural page roles.
- **Field Planning**: Defines typed field structures (string, text, rich-text, media, numbers, booleans, dates, select).
- **Relationship Planning**: Models explicit associations (`1:1`, `1:N`, `N:M`) with referential integrity.
- **Taxonomy Planning**: Configures hierarchical categories and flat tags mapped to entities.
- **Global Settings & Reuse**: Synthesizes sitewide constants and identifies cross-page reusable content blocks.
- **Review & Approval**: Supports human inspection, entity/field mutations, and cryptographic SHA-256 spec hashing.

## Usage

```typescript
import { ContentModelEngine } from '@sitespec/content-model';

const engine = new ContentModelEngine();
const blueprint = engine.generate({
  businessProfile,
  architectureBlueprint,
});
```

