import { z } from "zod";
import { CamelIdSchema, ExtensionsEnvelopeSchema, KebabIdSchema } from "./primitives.js";

export const CANONICAL_FIELD_TYPES = [
  "shortText",
  "longText",
  "richText",
  "slug",
  "email",
  "url",
  "phone",
  "integer",
  "decimal",
  "boolean",
  "date",
  "dateTime",
  "time",
  "enum",
  "media",
  "object",
  "repeater",
  "flexibleBlocks",
  "locationPoint"
] as const;

export const COMPOSITE_FIELD_TYPES = new Set(["object", "repeater", "flexibleBlocks"]);

export const FieldTypeSchema = z.enum(CANONICAL_FIELD_TYPES);

export const FieldValidationRulesSchema = z
  .object({
    minLength: z.number().int().min(0).optional(),
    maxLength: z.number().int().min(1).optional(),
    pattern: z.string().min(1).optional(),
    patternMessage: z.string().min(1).optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    step: z.number().positive().optional(),
    unique: z.boolean().optional(),
    allowedMediaKinds: z.array(z.enum(["image", "vector", "video", "document"])).min(1).optional(),
    maxFileSizeBytes: z.number().int().positive().optional(),
    aspectRatioHint: z.string().min(1).optional(),
    allowedFormatting: z.array(z.string().min(1)).optional()
  })
  .strict();

export const LeafFieldDefinitionSchema = z
  .object({
    id: CamelIdSchema,
    label: z.string().min(1),
    description: z.string().optional(),
    type: FieldTypeSchema,
    required: z.boolean(),
    localized: z.boolean().optional(),
    multiple: z.boolean().optional(),
    sourceFieldId: CamelIdSchema.optional(),
    defaultValue: z.unknown().optional(),
    options: z
      .array(
        z
          .object({
            value: z.string().min(1),
            label: z.string().min(1)
          })
          .strict()
      )
      .min(1)
      .optional(),
    subFields: z.array(z.any()).optional(),
    blocks: z.array(z.any()).optional(),
    validation: FieldValidationRulesSchema.optional(),
    extensions: ExtensionsEnvelopeSchema.optional()
  })
  .strict();

export const FieldDefinitionSchema: z.ZodTypeAny = z
  .object({
    id: CamelIdSchema,
    label: z.string().min(1),
    description: z.string().optional(),
    type: FieldTypeSchema,
    required: z.boolean(),
    localized: z.boolean().optional(),
    multiple: z.boolean().optional(),
    sourceFieldId: CamelIdSchema.optional(),
    defaultValue: z.unknown().optional(),
    options: z
      .array(
        z
          .object({
            value: z.string().min(1),
            label: z.string().min(1)
          })
          .strict()
      )
      .min(1)
      .optional(),
    subFields: z.array(LeafFieldDefinitionSchema).min(1).optional(),
    blocks: z
      .array(
        z
          .object({
            id: KebabIdSchema,
            label: z.string().min(1),
            fields: z.array(LeafFieldDefinitionSchema).min(1)
          })
          .strict()
      )
      .min(1)
      .optional(),
    validation: FieldValidationRulesSchema.optional(),
    extensions: ExtensionsEnvelopeSchema.optional()
  })
  .strict()
  .superRefine((field, ctx) => {
    if (field.type === "enum" && (!field.options || field.options.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["options"],
        message: "Field of type 'enum' must declare a non-empty 'options' array"
      });
    }
    if ((field.type === "object" || field.type === "repeater") && (!field.subFields || field.subFields.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["subFields"],
        message: `Field of type '${field.type}' must declare a non-empty 'subFields' array`
      });
    }
    if (field.type === "flexibleBlocks" && (!field.blocks || field.blocks.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["blocks"],
        message: "Field of type 'flexibleBlocks' must declare a non-empty 'blocks' array"
      });
    }
    // Enforce maximum composite nesting depth of 1 (VAL-SYN-004)
    if (field.subFields) {
      field.subFields.forEach((sub, idx) => {
        if (COMPOSITE_FIELD_TYPES.has(sub.type)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["subFields", idx, "type"],
            message: `Composite sub-field '${sub.id}' cannot nest composite type '${sub.type}' (maximum composite nesting depth is 1)`
          });
        }
      });
    }
    if (field.blocks) {
      field.blocks.forEach((block, bIdx) => {
        block.fields.forEach((sub, fIdx) => {
          if (COMPOSITE_FIELD_TYPES.has(sub.type)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["blocks", bIdx, "fields", fIdx, "type"],
              message: `Flexible block '${block.id}' sub-field '${sub.id}' cannot nest composite type '${sub.type}' (maximum composite nesting depth is 1)`
            });
          }
        });
      });
    }
  });

export const TaxonomyTermSchema = z
  .object({
    id: KebabIdSchema,
    slug: z.string().min(1),
    label: z.string().min(1),
    description: z.string().optional(),
    parentId: KebabIdSchema.optional()
  })
  .strict();

export const TaxonomySchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    pluralName: z.string().min(1),
    hierarchical: z.boolean(),
    applicableContentTypes: z.array(KebabIdSchema).min(1),
    selectionCardinality: z.enum(["single", "multiple"]),
    terms: z.array(TaxonomyTermSchema).optional()
  })
  .strict();

export const ContentTypeSchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    pluralName: z.string().min(1),
    kind: z.enum(["collection", "singleton"]),
    routeable: z.boolean(),
    identifierField: CamelIdSchema,
    slugField: CamelIdSchema.optional(),
    taxonomies: z.array(KebabIdSchema).optional(),
    publishingPolicy: z
      .object({
        supportsDrafts: z.boolean(),
        defaultSort: z
          .object({
            field: CamelIdSchema,
            direction: z.enum(["asc", "desc"])
          })
          .strict()
          .optional()
      })
      .strict(),
    fields: z.array(FieldDefinitionSchema).min(1),
    extensions: ExtensionsEnvelopeSchema.optional()
  })
  .strict();

export const RelationshipSchema = z
  .object({
    id: KebabIdSchema,
    sourceContentTypeId: KebabIdSchema,
    sourceFieldId: CamelIdSchema,
    targetContentTypeId: KebabIdSchema,
    inverseFieldId: CamelIdSchema.optional(),
    cardinality: z.enum(["oneToOne", "oneToMany", "manyToOne", "manyToMany"]),
    required: z.boolean(),
    minItems: z.number().int().min(0).optional(),
    maxItems: z.number().int().min(1).optional(),
    onDelete: z.enum(["restrict", "setNull", "cascade"])
  })
  .strict();

export const ContentModelSchema = z
  .object({
    taxonomies: z.array(TaxonomySchema).optional(),
    contentTypes: z.array(ContentTypeSchema).min(1),
    relationships: z.array(RelationshipSchema).optional(),
    seedEntries: z.record(z.string(), z.array(z.record(z.string(), z.unknown()))).optional()
  })
  .strict();

