import { z } from "zod";

export const AuthGuardConfigSchema = z.object({
  required: z.boolean(),
  loginPath: z.string(),
  unauthorizedRedirect: z.string()
});

export const PortalNavItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  route: z.string(),
  icon: z.string().optional()
});

export const PortalWidgetSpecSchema = z.object({
  id: z.string(),
  type: z.enum(['metric-card', 'data-table', 'document-list', 'activity-feed', 'action-banner']),
  title: z.string(),
  config: z.record(z.any())
});

export const PortalViewSpecSchema = z.object({
  route: z.string(),
  title: z.string(),
  widgets: z.array(PortalWidgetSpecSchema)
});

export const PortalBlueprintSpecSchema = z.object({
  id: z.string(),
  baseRoute: z.string(),
  authGuard: AuthGuardConfigSchema,
  navigation: z.array(PortalNavItemSchema),
  views: z.array(PortalViewSpecSchema)
});

