export interface HydratedRecord {
  id: string;
  entityId: string;
  slug: string;
  title: string;
  data: Record<string, unknown>;
  metadata: {
    createdAt: string;
    updatedAt: string;
    author?: string;
    status: 'published' | 'draft';
  };
}

export interface HydratedDataset {
  archetype: string;
  generatedAt: string;
  collections: Record<string, HydratedRecord[]>;
}

export interface HydrationOptions {
  archetype?: string;
  recordsPerCollection?: number;
  seed?: string;
  locale?: string;
}

