import { z } from 'zod';

export const NavigationItemStyleSchema = z.enum(['standard', 'dropdown', 'cta_button']);

export type NavigationItem = {
  id: string;
  label: string;
  targetPageId?: string;
  externalUrl?: string;
  style?: 'standard' | 'dropdown' | 'cta_button';
  children?: NavigationItem[];
  order?: number;
};

export const NavigationItemSchema: z.ZodType<NavigationItem> = z.lazy(() =>
  z.object({
    id: z.string().min(1, 'Navigation item id is required'),
    label: z.string().min(1, 'Navigation label is required'),
    targetPageId: z.string().optional(),
    externalUrl: z.string().url().optional(),
    style: NavigationItemStyleSchema.default('standard'),
    children: z.array(NavigationItemSchema).optional(),
    order: z.number().int().default(0)
  })
);

export const NavigationMenuSchema = z.object({
  id: z.string().min(1, 'Menu id is required'),
  name: z.string().min(1, 'Menu name is required'),
  items: z.array(NavigationItemSchema).default([])
});

export const NavigationArchitectureSchema = z.object({
  primary: NavigationMenuSchema,
  footer: NavigationMenuSchema,
  utility: NavigationMenuSchema.optional(),
  mobile: NavigationMenuSchema.optional()
});

export type NavigationItemStyle = z.infer<typeof NavigationItemStyleSchema>;
export type NavigationMenu = z.infer<typeof NavigationMenuSchema>;
export type NavigationArchitecture = z.infer<typeof NavigationArchitectureSchema>;
