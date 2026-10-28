import { z } from "zod";
import { ColorValueSchema, KebabIdSchema } from "./primitives.js";

export const SemanticColorTokensSchema = z
  .object({
    backgroundPrimary: ColorValueSchema,
    backgroundSecondary: ColorValueSchema,
    backgroundMuted: ColorValueSchema,
    backgroundInverse: ColorValueSchema,
    surfaceCard: ColorValueSchema,
    surfaceOverlay: ColorValueSchema,
    textPrimary: ColorValueSchema,
    textSecondary: ColorValueSchema,
    textMuted: ColorValueSchema,
    textInverse: ColorValueSchema,
    textOnBrand: ColorValueSchema,
    actionPrimary: ColorValueSchema,
    actionPrimaryHover: ColorValueSchema,
    actionSecondary: ColorValueSchema,
    linkDefault: ColorValueSchema,
    focusRing: ColorValueSchema,
    borderSubtle: ColorValueSchema,
    borderStrong: ColorValueSchema,
    statusSuccess: ColorValueSchema,
    statusWarning: ColorValueSchema,
    statusError: ColorValueSchema,
    statusInfo: ColorValueSchema
  })
  .strict();

export const FontFamilyDefSchema = z
  .object({
    name: z.string().min(1),
    fallbackStack: z.enum(["serif", "sans-serif", "monospace"]),
    source: z.enum(["system", "webFont", "selfHosted"]),
    weights: z.array(z.number().int().min(100).max(900)).min(1)
  })
  .strict();

export const TypographyStyleScaleSchema = z
  .object({
    fontSize: z.string().min(1),
    lineHeight: z.string().min(1),
    letterSpacing: z.string().min(1),
    fontWeight: z.number().int().min(100).max(900)
  })
  .strict();

export const ElevationTokenSchema = z
  .object({
    offsetY: z.string().min(1),
    offsetX: z.string().min(1).optional(),
    blur: z.string().min(1),
    spread: z.string().min(1),
    color: ColorValueSchema,
    opacity: z.number().min(0).max(1)
  })
  .strict();

export const DesignSystemSchema = z
  .object({
    brand: z
      .object({
        personality: z.array(z.string().min(1)).min(1),
        visualDensity: z.enum(["spacious", "balanced", "compact"]),
        surfaceStyle: z.enum(["flat", "subtle-elevation", "bordered", "glass"]),
        cornerStyle: z.enum(["sharp", "rounded", "pill"]),
        logos: z
          .object({
            primaryAssetId: KebabIdSchema,
            inverseAssetId: KebabIdSchema.optional(),
            monochromeAssetId: KebabIdSchema.optional()
          })
          .strict()
          .optional()
      })
      .strict(),
    colors: z
      .object({
        contrastTarget: z.enum(["WCAG-AA", "WCAG-AAA"]),
        palette: z.record(z.string(), z.union([ColorValueSchema, z.record(z.string(), ColorValueSchema)])),
        semantic: z
          .object({
            light: SemanticColorTokensSchema,
            dark: SemanticColorTokensSchema.optional()
          })
          .strict()
      })
      .strict(),
    typography: z
      .object({
        fontFamilies: z
          .object({
            heading: FontFamilyDefSchema,
            body: FontFamilyDefSchema,
            mono: FontFamilyDefSchema.optional(),
            accent: FontFamilyDefSchema.optional()
          })
          .strict(),
        scale: z.record(z.string(), TypographyStyleScaleSchema)
      })
      .strict(),
    spacing: z
      .object({
        baseUnit: z.string().min(1),
        tokens: z.record(z.string(), z.string().min(1))
      })
      .strict(),
    layout: z
      .object({
        maxContainerWidth: z.string().min(1),
        columns: z.number().int().min(1).max(24),
        gutter: z.string().min(1),
        breakpoints: z
          .object({
            sm: z.number().int().positive(),
            md: z.number().int().positive(),
            lg: z.number().int().positive(),
            xl: z.number().int().positive(),
            "2xl": z.number().int().positive()
          })
          .strict()
      })
      .strict(),
    effects: z
      .object({
        radii: z.record(z.string(), z.string().min(1)),
        elevation: z.record(z.string(), ElevationTokenSchema),
        motion: z
          .object({
            durations: z
              .object({
                fast: z.string().min(1),
                normal: z.string().min(1),
                slow: z.string().min(1)
              })
              .strict(),
            easingProfile: z.enum(["standard", "decelerate", "accelerate"]),
            respectReducedMotion: z.literal(true)
          })
          .strict()
      })
      .strict()
  })
  .strict();

