import { z } from "zod";
import { ColorSystemSchema } from "./color.schema.js";
import { TypographySystemSchema } from "./typography.schema.js";
import { SpacingSystemSchema } from "./spacing.schema.js";
import { RadiusSystemSchema } from "./radius.schema.js";
import { ShadowSystemSchema } from "./shadow.schema.js";

export const DesignTokensSchema = z.object({
  colors: ColorSystemSchema,
  typography: TypographySystemSchema,
  spacing: SpacingSystemSchema,
  radius: RadiusSystemSchema,
  shadows: ShadowSystemSchema,
});

export type DesignTokens = z.infer<typeof DesignTokensSchema>;
