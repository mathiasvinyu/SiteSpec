import { z } from "zod";

export const FacetConfigSchema = z.object({
  key: z.string(),
  label: z.string(),
  type: z.enum(['checkbox-list', 'select-dropdown', 'pill-toggle']),
  allowMultiple: z.boolean()
});

export const SortOptionSchema = z.object({
  key: z.string(),
  label: z.string(),
  direction: z.enum(['asc', 'desc'])
});

export const SearchFilterSpecSchema = z.object({
  id: z.string(),
  targetCollection: z.string(),
  searchableFields: z.array(z.string()).min(1),
  facets: z.array(FacetConfigSchema),
  sortOptions: z.array(SortOptionSchema).optional(),
  emptyState: z.object({
    title: z.string(),
    message: z.string(),
    resetLabel: z.string()
  })
});

