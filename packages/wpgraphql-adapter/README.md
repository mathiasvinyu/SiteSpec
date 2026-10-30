# @sitespec/wpgraphql-adapter

WPGraphQL Adapter v1 for SiteSpec.

## Architectural Role

In accordance with the SiteSpec Constitution, **The Specification Is The Product** and **WPGraphQL is an implementation adapter**.

This package provides deterministic compilation of validated SiteSpec models into **WPGraphQL Schema Exposure Rules**.

```text
SiteSpec
   ↓
WordPress (CPTs & Taxonomies)
   ↓
ACF (Field Groups & Fields)
   ↓
WPGraphQL (Schema Exposure Layer)
```

**Scope**:
- Schema exposure configuration only (`show_in_graphql`, PascalCase single names, camelCase plural queries, field registrations, relationship resolvers, global settings type).
- **Does not generate frontend queries, Apollo clients, or Astro data fetching.**

## Installation & Usage

```typescript
import { compileWPGraphQLAdapter } from '@sitespec/wpgraphql-adapter';

const bundle = compileWPGraphQLAdapter(siteSpec, {
  typePrefix: '',
  provenanceHeaders: true
});

// bundle.files contains:
// - inc/wpgraphql-schema.php
// - manifest.json
```

