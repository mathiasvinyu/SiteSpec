# @sitespec/content-blueprint

Canonical Content Model Blueprint schemas, TypeScript type definitions, and two-tier validators for the SiteSpec platform.

## Overview

`@sitespec/content-blueprint` establishes the canonical source of truth for all content entities, attributes, relationships, taxonomies, global settings, and reusable content blocks. It adheres strictly to the SiteSpec Constitution:
- **CMS-Agnostic**: Contains zero WordPress, ACF, or GraphQL constructs.
- **Framework-Agnostic**: Contains zero Astro, React, or HTML/CSS constructs.
- **Two-Tier Validation**: Combines Zod syntactic schema parsing with semantic graph referential integrity checks.

## Usage

```typescript
import { ContentBlueprintValidator, type ContentModelBlueprint } from '@sitespec/content-blueprint';

const validator = new ContentBlueprintValidator();
const result = validator.validate(myBlueprint);

if (!result.isValid) {
  console.error('Validation issues:', result.errors);
}
```

