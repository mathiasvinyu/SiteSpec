import { z } from "zod";

export const KEBAB_ID_REGEX = /^[a-z][a-z0-9-]{1,62}[a-z0-9]$/;
export const CAMEL_ID_REGEX = /^[a-z][a-zA-Z0-9]{1,63}$/;
export const SEMVER_REGEX = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
export const SPEC_VERSION_V1_REGEX = /^1\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
export const SHA256_DIGEST_REGEX = /^sha256:[a-f0-9]{64}$/;
export const EXTENSION_KEY_REGEX = /^x-[a-z0-9-]+$/;
export const BCP47_REGEX = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/;
export const SRGB_HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
export const OKLCH_REGEX = /^oklch\(\s*[\d.]+%?\s+[\d.]+\s+[\d.]+(\s*\/\s*[\d.]+%?)?\s*\)$/;

export const KebabIdSchema = z
  .string()
  .regex(KEBAB_ID_REGEX, "Identifier must be lowercase kebab-case matching ^[a-z][a-z0-9-]{1,62}[a-z0-9]$");

export const CamelIdSchema = z
  .string()
  .regex(CAMEL_ID_REGEX, "Field identifier must be camelCase matching ^[a-z][a-zA-Z0-9]{1,63}$");

export const SemVerSchema = z
  .string()
  .regex(SEMVER_REGEX, "Version must be valid Semantic Versioning (MAJOR.MINOR.PATCH)");

export const SpecVersionSchema = z
  .string()
  .regex(SPEC_VERSION_V1_REGEX, "specVersion must be compatible with ^1.0.0");

export const Sha256DigestSchema = z
  .string()
  .regex(SHA256_DIGEST_REGEX, "contentHash must match ^sha256:[a-f0-9]{64}$");

export const BCP47TagSchema = z
  .string()
  .regex(BCP47_REGEX, "Locale must be a valid BCP-47 language tag (e.g., en-GB, en-US)");

export const ColorValueSchema = z
  .string()
  .refine(
    (v) => SRGB_HEX_REGEX.test(v) || OKLCH_REGEX.test(v),
    "Colour value must be canonical sRGB hex (#RRGGBB) or oklch(...) notation"
  );

export const ExtensionsEnvelopeSchema = z
  .record(
    z.string().regex(EXTENSION_KEY_REGEX, "Extension key must be namespaced with x- prefix (e.g. x-vendor)"),
    z.unknown()
  );

