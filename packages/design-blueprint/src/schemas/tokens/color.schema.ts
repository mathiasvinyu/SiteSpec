import { z } from "zod";

const hexRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export const ColorTokenSchema = z.object({
  hex: z.string().regex(hexRegex, "Must be a valid hex color (e.g. #0055ff)"),
  hsl: z.string().optional(),
  role: z.string().min(1),
  description: z.string().optional(),
});

export type ColorToken = z.infer<typeof ColorTokenSchema>;

export const InteractiveColorRoleSchema = z.object({
  base: ColorTokenSchema,
  hover: ColorTokenSchema.optional(),
  active: ColorTokenSchema.optional(),
  contrastText: ColorTokenSchema,
});

export type InteractiveColorRole = z.infer<typeof InteractiveColorRoleSchema>;

export const ColorPaletteSchema = z.object({
  primary: InteractiveColorRoleSchema,
  secondary: InteractiveColorRoleSchema,
  accent: z.object({
    base: ColorTokenSchema,
    contrastText: ColorTokenSchema,
  }),
  neutrals: z.object({
    background: ColorTokenSchema,
    surface: ColorTokenSchema,
    surfaceMuted: ColorTokenSchema,
    border: ColorTokenSchema,
    borderMuted: ColorTokenSchema,
    textPrimary: ColorTokenSchema,
    textSecondary: ColorTokenSchema,
    textMuted: ColorTokenSchema,
  }),
  semantic: z.object({
    success: z.object({ base: ColorTokenSchema, contrastText: ColorTokenSchema }),
    warning: z.object({ base: ColorTokenSchema, contrastText: ColorTokenSchema }),
    danger: z.object({ base: ColorTokenSchema, contrastText: ColorTokenSchema }),
    info: z.object({ base: ColorTokenSchema, contrastText: ColorTokenSchema }),
  }),
});

export type ColorPalette = z.infer<typeof ColorPaletteSchema>;

export const ColorSystemSchema = z.object({
  palette: ColorPaletteSchema,
  rationale: z.string().min(1),
});

export type ColorSystem = z.infer<typeof ColorSystemSchema>;

