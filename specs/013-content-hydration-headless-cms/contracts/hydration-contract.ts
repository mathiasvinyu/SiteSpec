# Contract: Content Hydration Engine

**Interface**: `packages/content-model` / `packages/astro-generator`  
**Purpose**: Synthesizes realistic, sector-tailored mock seed data for declared entities to prevent empty-state rendering.

```typescript
export interface HydrationOptions {
  archetype?: string;          // Archetype ID (e.g. "professional-services", "saas")
  recordsPerCollection?: number;// Default: 4
  seed?: string;               // Deterministic random seed string
  locale?: string;             // Default: "en-US"
}

export interface ContentHydrator {
  /**
   * Generates a fully populated HydratedDataset from a SiteSpec definition.
   */
  hydrate(spec: SiteSpecV1, options?: HydrationOptions): Promise<HydratedDataset>;

  /**
   * Hydrates a single collection given an entity definition.
   */
  hydrateCollection(
    entity: ContentEntityDefinition,
    options?: HydrationOptions,
    existingContext?: Record<string, HydratedRecord[]>
  ): HydratedRecord[];
}
```

