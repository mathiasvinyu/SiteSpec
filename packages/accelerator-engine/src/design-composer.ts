import { ColorPaletteTemplate, TypographyTemplate, SpacingScale, DesignGuidance } from '@sitespec/accelerator-framework';

export interface CompanyBrandInput {
  brandColors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
    background?: string;
  };
  typography?: {
    headingFamily?: string;
    bodyFamily?: string;
  };
}

export interface ProjectDesignOverride {
  paletteOverrides?: Partial<ColorPaletteTemplate>;
  typographyOverrides?: Partial<TypographyTemplate>;
  spacingOverrides?: Partial<SpacingScale>;
}

export function composeDesignTokens(
  baseDesign: DesignGuidance,
  companyBrand?: CompanyBrandInput,
  projectOverrides?: ProjectDesignOverride
): DesignGuidance {
  const mergedPalette: ColorPaletteTemplate = {
    ...baseDesign.palette,
    ...(companyBrand?.brandColors || {}),
    ...(projectOverrides?.paletteOverrides || {})
  };

  const mergedTypography: TypographyTemplate = {
    ...baseDesign.typography,
    headingFamily: projectOverrides?.typographyOverrides?.headingFamily ||
                   companyBrand?.typography?.headingFamily ||
                   baseDesign.typography.headingFamily,
    bodyFamily: projectOverrides?.typographyOverrides?.bodyFamily ||
                companyBrand?.typography?.bodyFamily ||
                baseDesign.typography.bodyFamily,
    scaleRatio: projectOverrides?.typographyOverrides?.scaleRatio ||
                baseDesign.typography.scaleRatio
  };

  const mergedSpacing: SpacingScale = {
    baseUnit: projectOverrides?.spacingOverrides?.baseUnit || baseDesign.spacing.baseUnit,
    scale: {
      ...baseDesign.spacing.scale,
      ...(projectOverrides?.spacingOverrides?.scale || {})
    }
  };

  return {
    traits: baseDesign.traits,
    palette: mergedPalette,
    typography: mergedTypography,
    spacing: mergedSpacing
  };
}

