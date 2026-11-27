import { runBlueprintConsistencyChecks } from "./blueprint-checks.js";
import { ContentType, FieldDefinition, SiteSpecV1, ValidationDiagnostic } from "../types/sitespec.js";
import { meetsContrastTarget } from "./wcag-contrast.js";

function normalizeRoutePath(p: string): string {
  if (p === "/") return "/";
  return p.replace(/\/+$/, "").toLowerCase();
}

function routePatternsConflict(patternA: string, patternB: string): boolean {
  const segsA = normalizeRoutePath(patternA).split("/").filter(Boolean);
  const segsB = normalizeRoutePath(patternB).split("/").filter(Boolean);
  if (segsA.length !== segsB.length) return false;

  for (let i = 0; i < segsA.length; i++) {
    const isParamA = segsA[i].startsWith("{") && segsA[i].endsWith("}");
    const isParamB = segsB[i].startsWith("{") && segsB[i].endsWith("}");
    if (isParamA || isParamB) continue;
    if (segsA[i] !== segsB[i]) return false;
  }
  return true;
}

export function runStage3ConsistencyValidation(spec: SiteSpecV1): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];

  // 1. VAL-CON-001: Single Homepage Invariant
  const homePages = spec.pages
    .map((p, idx) => ({ page: p, idx }))
    .filter(({ page }) => page.isHome || page.path === "/");

  if (homePages.length === 0) {
    diagnostics.push({
      code: "VAL-CON-001",
      stage: "VAL-CON",
      severity: "error",
      path: "$.pages",
      message: "Specification must define exactly one homepage with isHome: true and path: '/'"
    });
  } else if (homePages.length > 1) {
    homePages.forEach(({ page, idx }) => {
      diagnostics.push({
        code: "VAL-CON-001",
        stage: "VAL-CON",
        severity: "error",
        path: `$.pages[${idx}]`,
        message: `Multiple homepages detected ('${page.id}'). Exactly one page may declare isHome: true or path: '/'`
      });
    });
  } else {
    const { page, idx } = homePages[0];
    if (!page.isHome || page.path !== "/" || page.kind !== "static") {
      diagnostics.push({
        code: "VAL-CON-001",
        stage: "VAL-CON",
        severity: "error",
        path: `$.pages[${idx}]`,
        message: `Homepage '${page.id}' must declare isHome: true, path: '/', and kind: 'static'`
      });
    }
  }

  // 2. VAL-CON-002: Route Uniqueness & Disambiguation
  const staticPaths = new Map<string, { id: string; idx: number }>();
  const dynamicRoutes: Array<{ id: string; pattern: string; idx: number }> = [];

  spec.pages.forEach((page, idx) => {
    if (page.kind === "static" || page.kind === "collectionIndex") {
      const norm = normalizeRoutePath(page.path);
      const existing = staticPaths.get(norm);
      if (existing) {
        diagnostics.push({
          code: "VAL-CON-002",
          stage: "VAL-CON",
          severity: "error",
          path: `$.pages[${idx}].path`,
          message: `Duplicate static/index route path '${norm}' shared by pages '${existing.id}' and '${page.id}'`
        });
      } else {
        staticPaths.set(norm, { id: page.id, idx });
      }
    } else if (page.kind === "collectionDetail" || page.kind === "taxonomyArchive") {
      const pattern = page.routePattern ?? page.path;
      dynamicRoutes.push({ id: page.id, pattern, idx });
    }
  });

  // Check dynamic vs dynamic and static vs dynamic collisions
  for (let i = 0; i < dynamicRoutes.length; i++) {
    const dynA = dynamicRoutes[i];
    for (let j = i + 1; j < dynamicRoutes.length; j++) {
      const dynB = dynamicRoutes[j];
      if (routePatternsConflict(dynA.pattern, dynB.pattern)) {
        diagnostics.push({
          code: "VAL-CON-002",
          stage: "VAL-CON",
          severity: "error",
          path: `$.pages[${dynB.idx}].routePattern`,
          message: `Ambiguous dynamic route pattern collision between '${dynA.id}' ('${dynA.pattern}') and '${dynB.id}' ('${dynB.pattern}')`
        });
      }
    }

    for (const [staticPath, staticMeta] of staticPaths.entries()) {
      if (staticPath === "/") continue;
      if (routePatternsConflict(staticPath, dynA.pattern)) {
        diagnostics.push({
          code: "VAL-CON-002",
          stage: "VAL-CON",
          severity: "error",
          path: `$.pages[${staticMeta.idx}].path`,
          message: `Static page '${staticMeta.id}' at '${staticPath}' collides ambiguously with dynamic route pattern '${dynA.pattern}' on page '${dynA.id}'`
        });
      }
    }
  }

  // 3. VAL-CON-003: Routeable Content Type Completeness
  const detailPagesByContentType = new Set(
    spec.pages.filter((p) => p.kind === "collectionDetail" && p.contentTypeId).map((p) => p.contentTypeId!)
  );

  spec.contentModel.contentTypes.forEach((ct, ctIdx) => {
    if (ct.routeable) {
      if (!ct.slugField) {
        diagnostics.push({
          code: "VAL-CON-003",
          stage: "VAL-CON",
          severity: "error",
          path: `$.contentModel.contentTypes[${ctIdx}].slugField`,
          message: `Routeable contentType '${ct.id}' must define a valid 'slugField'`
        });
      } else {
        const slugFieldDef = ct.fields.find((f) => f.id === ct.slugField);
        if (slugFieldDef && slugFieldDef.type !== "slug") {
          diagnostics.push({
            code: "VAL-CON-003",
            stage: "VAL-CON",
            severity: "error",
            path: `$.contentModel.contentTypes[${ctIdx}].slugField`,
            message: `slugField '${ct.slugField}' on contentType '${ct.id}' must have type 'slug'`
          });
        }
      }

      if (!detailPagesByContentType.has(ct.id)) {
        diagnostics.push({
          code: "VAL-CON-003",
          stage: "VAL-CON",
          severity: "error",
          path: `$.contentModel.contentTypes[${ctIdx}].routeable`,
          message: `ContentType '${ct.id}' has routeable: true, but no 'collectionDetail' page is bound to contentTypeId '${ct.id}'`
        });
      }
    }
  });

  // 4. VAL-CON-004: Locale Consistency
  if (!spec.site.locales.supported.includes(spec.site.locales.default)) {
    diagnostics.push({
      code: "VAL-CON-004",
      stage: "VAL-CON",
      severity: "error",
      path: "$.site.locales.default",
      message: `Default locale '${spec.site.locales.default}' must be included in site.locales.supported`
    });
  }

  // 5. VAL-CON-005: Design Token Completeness & Accessibility Contrast Verification
  const target = spec.designSystem.colors.contrastTarget;
  const light = spec.designSystem.colors.semantic.light;
  const requiredPairs: Array<{ fgKey: keyof typeof light; bgKey: keyof typeof light; label: string }> = [
    { fgKey: "textPrimary", bgKey: "backgroundPrimary", label: "textPrimary on backgroundPrimary" },
    { fgKey: "textSecondary", bgKey: "backgroundPrimary", label: "textSecondary on backgroundPrimary" },
    { fgKey: "textPrimary", bgKey: "surfaceCard", label: "textPrimary on surfaceCard" },
    { fgKey: "textInverse", bgKey: "backgroundInverse", label: "textInverse on backgroundInverse" },
    { fgKey: "textOnBrand", bgKey: "actionPrimary", label: "textOnBrand on actionPrimary" }
  ];

  for (const pair of requiredPairs) {
    const fg = light[pair.fgKey];
    const bg = light[pair.bgKey];
    const check = meetsContrastTarget(fg, bg, target);
    if (!check.passes) {
      diagnostics.push({
        code: "VAL-CON-005",
        stage: "VAL-CON",
        severity: "error",
        path: `$.designSystem.colors.semantic.light.${pair.fgKey}`,
        message: `Semantic colour pair (${pair.label}: ${fg} on ${bg}) has contrast ratio ${
          check.ratio ?? "invalid"
        }:1, which fails ${target} minimum requirement (${check.requiredRatio}:1)`
      });
    }
  }

  // 6. VAL-CON-006: Seed Entry Conformance
  validateSeedEntries(spec, diagnostics);

  // 7. VAL-CON-007: Advisory Quality Warnings (Non-blocking 'warning' severity)
  emitAdvisoryWarnings(spec, diagnostics);

  diagnostics.push(...runBlueprintConsistencyChecks(spec));

  return diagnostics;
}

function validateSeedEntries(spec: SiteSpecV1, diagnostics: ValidationDiagnostic[]): void {
  const seedEntries = spec.contentModel.seedEntries;
  if (!seedEntries) return;

  const ctMap = new Map<string, ContentType>(spec.contentModel.contentTypes.map((ct) => [ct.id, ct]));
  const relsBySource = new Map<string, typeof spec.contentModel.relationships>();
  for (const rel of spec.contentModel.relationships ?? []) {
    const list = relsBySource.get(rel.sourceContentTypeId) ?? [];
    list.push(rel);
    relsBySource.set(rel.sourceContentTypeId, list);
  }

  // Collect all seed entry IDs by contentTypeId for relationship target verification
  const seedIdsByType = new Map<string, Set<string>>();
  for (const [ctId, entries] of Object.entries(seedEntries)) {
    const idSet = new Set<string>();
    entries.forEach((entry, eIdx) => {
      const idVal = entry.id;
      if (typeof idVal !== "string" || !idVal) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: `$.contentModel.seedEntries.${ctId}[${eIdx}].id`,
          message: `Seed entry in '${ctId}' is missing a valid string 'id'`
        });
      } else {
        if (idSet.has(idVal)) {
          diagnostics.push({
            code: "VAL-REF-001",
            stage: "VAL-REF",
            severity: "error",
            path: `$.contentModel.seedEntries.${ctId}[${eIdx}].id`,
            message: `Duplicate seedEntry id '${idVal}' in contentType '${ctId}'`
          });
        }
        idSet.add(idVal);
      }
    });
    seedIdsByType.set(ctId, idSet);
  }

  // Build taxonomy term map
  const taxTermMap = new Map<string, Set<string>>();
  const taxMetaMap = new Map((spec.contentModel.taxonomies ?? []).map((t) => [t.id, t]));
  for (const tax of spec.contentModel.taxonomies ?? []) {
    taxTermMap.set(tax.id, new Set((tax.terms ?? []).map((t) => t.id)));
  }

  for (const [ctId, entries] of Object.entries(seedEntries)) {
    const ct = ctMap.get(ctId);
    if (!ct) {
      diagnostics.push({
        code: "VAL-CON-006",
        stage: "VAL-CON",
        severity: "error",
        path: `$.contentModel.seedEntries.${ctId}`,
        message: `seedEntries defines records for unknown contentType '${ctId}'`
      });
      continue;
    }

    const uniqueValueTracker = new Map<string, Set<unknown>>();
    const sourceRels = relsBySource.get(ctId) ?? [];

    entries.forEach((entry, eIdx) => {
      const entryPath = `$.contentModel.seedEntries.${ctId}[${eIdx}]`;

      // Validate defined fields
      for (const field of ct.fields) {
        const val = entry[field.id];
        if (val === undefined || val === null) {
          if (field.required && field.defaultValue === undefined) {
            diagnostics.push({
              code: "VAL-CON-006",
              stage: "VAL-CON",
              severity: "error",
              path: `${entryPath}.${field.id}`,
              message: `Seed entry '${entry.id ?? eIdx}' in '${ctId}' is missing required field '${field.id}'`
            });
          }
          continue;
        }

        validateSeedFieldValue(field, val, `${entryPath}.${field.id}`, diagnostics);

        if (field.validation?.unique) {
          const seen = uniqueValueTracker.get(field.id) ?? new Set<unknown>();
          if (seen.has(val)) {
            diagnostics.push({
              code: "VAL-CON-006",
              stage: "VAL-CON",
              severity: "error",
              path: `${entryPath}.${field.id}`,
              message: `Seed entry '${entry.id ?? eIdx}' violates unique constraint on '${ctId}.${field.id}' with duplicate value '${String(val)}'`
            });
          }
          seen.add(val);
          uniqueValueTracker.set(field.id, seen);
        }
      }

      // Validate relationships on this entry
      for (const rel of sourceRels) {
        const relVal = entry[rel.sourceFieldId];
        if (relVal === undefined || relVal === null) {
          if (rel.required) {
            diagnostics.push({
              code: "VAL-CON-006",
              stage: "VAL-CON",
              severity: "error",
              path: `${entryPath}.${rel.sourceFieldId}`,
              message: `Seed entry '${entry.id ?? eIdx}' is missing required relationship field '${rel.sourceFieldId}'`
            });
          }
          continue;
        }

        const targetIds = seedIdsByType.get(rel.targetContentTypeId) ?? new Set<string>();
        if (rel.cardinality === "oneToOne" || rel.cardinality === "manyToOne") {
          if (typeof relVal !== "string") {
            diagnostics.push({
              code: "VAL-CON-006",
              stage: "VAL-CON",
              severity: "error",
              path: `${entryPath}.${rel.sourceFieldId}`,
              message: `Relationship '${rel.id}' (${rel.cardinality}) expects a single target ID string on '${rel.sourceFieldId}'`
            });
          } else if (!targetIds.has(relVal)) {
            diagnostics.push({
              code: "VAL-CON-006",
              stage: "VAL-CON",
              severity: "error",
              path: `${entryPath}.${rel.sourceFieldId}`,
              message: `Relationship '${rel.sourceFieldId}' references non-existent '${rel.targetContentTypeId}' seed entry '${relVal}'`
            });
          }
        } else {
          if (!Array.isArray(relVal)) {
            diagnostics.push({
              code: "VAL-CON-006",
              stage: "VAL-CON",
              severity: "error",
              path: `${entryPath}.${rel.sourceFieldId}`,
              message: `Relationship '${rel.id}' (${rel.cardinality}) expects an array of target IDs on '${rel.sourceFieldId}'`
            });
          } else {
            if (rel.minItems !== undefined && relVal.length < rel.minItems) {
              diagnostics.push({
                code: "VAL-CON-006",
                stage: "VAL-CON",
                severity: "error",
                path: `${entryPath}.${rel.sourceFieldId}`,
                message: `Relationship '${rel.sourceFieldId}' requires at least ${rel.minItems} linked items`
              });
            }
            relVal.forEach((tid, tIdx) => {
              if (typeof tid !== "string" || !targetIds.has(tid)) {
                diagnostics.push({
                  code: "VAL-CON-006",
                  stage: "VAL-CON",
                  severity: "error",
                  path: `${entryPath}.${rel.sourceFieldId}[${tIdx}]`,
                  message: `Relationship '${rel.sourceFieldId}' references non-existent '${rel.targetContentTypeId}' seed entry '${String(tid)}'`
                });
              }
            });
          }
        }
      }

      // Validate taxonomies on this entry
      if (entry.taxonomies && typeof entry.taxonomies === "object") {
        for (const [taxId, termRef] of Object.entries(entry.taxonomies as Record<string, unknown>)) {
          const taxMeta = taxMetaMap.get(taxId);
          const validTerms = taxTermMap.get(taxId);
          if (!taxMeta || !(ct.taxonomies ?? []).includes(taxId)) {
            diagnostics.push({
              code: "VAL-CON-006",
              stage: "VAL-CON",
              severity: "error",
              path: `${entryPath}.taxonomies.${taxId}`,
              message: `Taxonomy '${taxId}' is not applicable to contentType '${ctId}'`
            });
            continue;
          }
          if (taxMeta.selectionCardinality === "single") {
            if (typeof termRef !== "string" || (validTerms && validTerms.size > 0 && !validTerms.has(termRef))) {
              diagnostics.push({
                code: "VAL-CON-006",
                stage: "VAL-CON",
                severity: "error",
                path: `${entryPath}.taxonomies.${taxId}`,
                message: `Invalid taxonomy term '${String(termRef)}' for single-select taxonomy '${taxId}'`
              });
            }
          } else {
            if (!Array.isArray(termRef)) {
              diagnostics.push({
                code: "VAL-CON-006",
                stage: "VAL-CON",
                severity: "error",
                path: `${entryPath}.taxonomies.${taxId}`,
                message: `Taxonomy '${taxId}' has selectionCardinality 'multiple' and requires an array of term IDs`
              });
            } else if (validTerms && validTerms.size > 0) {
              termRef.forEach((tr, idx) => {
                if (typeof tr !== "string" || !validTerms.has(tr)) {
                  diagnostics.push({
                    code: "VAL-CON-006",
                    stage: "VAL-CON",
                    severity: "error",
                    path: `${entryPath}.taxonomies.${taxId}[${idx}]`,
                    message: `Unknown taxonomy term '${String(tr)}' in taxonomy '${taxId}'`
                  });
                }
              });
            }
          }
        }
      }
    });
  }
}

function validateSeedFieldValue(
  field: FieldDefinition,
  val: unknown,
  fieldPath: string,
  diagnostics: ValidationDiagnostic[]
): void {
  const rules = field.validation;

  switch (field.type) {
    case "shortText":
    case "longText":
    case "richText":
    case "slug":
    case "email":
    case "url":
    case "phone":
    case "date":
    case "dateTime":
    case "time": {
      if (typeof val !== "string") {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Field '${field.id}' (${field.type}) requires a string value`
        });
        return;
      }
      if (rules?.minLength !== undefined && val.length < rules.minLength) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Field '${field.id}' length (${val.length}) is below minLength (${rules.minLength})`
        });
      }
      if (rules?.maxLength !== undefined && val.length > rules.maxLength) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Field '${field.id}' length (${val.length}) exceeds maxLength (${rules.maxLength})`
        });
      }
      if (rules?.pattern && !new RegExp(rules.pattern).test(val)) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: rules.patternMessage ?? `Field '${field.id}' does not match pattern ${rules.pattern}`
        });
      }
      break;
    }
    case "integer":
    case "decimal": {
      if (typeof val !== "number" || (field.type === "integer" && !Number.isInteger(val))) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Field '${field.id}' (${field.type}) requires a valid ${field.type} number`
        });
        return;
      }
      if (rules?.min !== undefined && val < rules.min) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Field '${field.id}' value (${val}) is below min (${rules.min})`
        });
      }
      if (rules?.max !== undefined && val > rules.max) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Field '${field.id}' value (${val}) exceeds max (${rules.max})`
        });
      }
      break;
    }
    case "boolean": {
      if (typeof val !== "boolean") {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Field '${field.id}' requires a boolean value`
        });
      }
      break;
    }
    case "repeater": {
      if (!Array.isArray(val)) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Repeater field '${field.id}' requires an array of objects`
        });
        return;
      }
      if (rules?.min !== undefined && val.length < rules.min) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Repeater field '${field.id}' has ${val.length} items, below min (${rules.min})`
        });
      }
      if (rules?.max !== undefined && val.length > rules.max) {
        diagnostics.push({
          code: "VAL-CON-006",
          stage: "VAL-CON",
          severity: "error",
          path: fieldPath,
          message: `Repeater field '${field.id}' has ${val.length} items, exceeding max (${rules.max})`
        });
      }
      val.forEach((item, idx) => {
        if (!item || typeof item !== "object") return;
        for (const sub of field.subFields ?? []) {
          const subVal = (item as Record<string, unknown>)[sub.id];
          if (subVal === undefined || subVal === null) {
            if (sub.required) {
              diagnostics.push({
                code: "VAL-CON-006",
                stage: "VAL-CON",
                severity: "error",
                path: `${fieldPath}[${idx}].${sub.id}`,
                message: `Repeater item is missing required subField '${sub.id}'`
              });
            }
          } else {
            validateSeedFieldValue(sub, subVal, `${fieldPath}[${idx}].${sub.id}`, diagnostics);
          }
        }
      });
      break;
    }
    default:
      break;
  }
}

function emitAdvisoryWarnings(spec: SiteSpecV1, diagnostics: ValidationDiagnostic[]): void {
  // 1. Unreferenced assets in assets[]
  const referencedAssets = new Set<string>();
  if (spec.site.seo.defaultOpenGraphImageAssetId) {
    referencedAssets.add(spec.site.seo.defaultOpenGraphImageAssetId);
  }
  const logos = spec.designSystem.brand.logos;
  if (logos) {
    referencedAssets.add(logos.primaryAssetId);
    if (logos.inverseAssetId) referencedAssets.add(logos.inverseAssetId);
    if (logos.monochromeAssetId) referencedAssets.add(logos.monochromeAssetId);
  }
  spec.pages.forEach((page) => {
    if (page.seo.openGraph?.imageAssetId) {
      referencedAssets.add(page.seo.openGraph.imageAssetId);
    }
    page.sections.forEach((sec) => {
      const props = sec.props as Record<string, any> | undefined;
      if (props?.mediaAssetId) referencedAssets.add(props.mediaAssetId);
      if (Array.isArray(props?.assetIds)) {
        props.assetIds.forEach((id: string) => referencedAssets.add(id));
      }
    });
  });

  (spec.assets ?? []).forEach((asset, idx) => {
    if (!referencedAssets.has(asset.id)) {
      diagnostics.push({
        code: "VAL-CON-007",
        stage: "VAL-CON",
        severity: "warning",
        path: `$.assets[${idx}].id`,
        message: `Asset '${asset.id}' is registered in assets[] but never referenced in site, designSystem, pages, or seedEntries`
      });
    }
  });

  // 2. Collection content types with zero seedEntries
  const seeds = spec.contentModel.seedEntries ?? {};
  spec.contentModel.contentTypes.forEach((ct, idx) => {
    if (ct.kind === "collection" && (!seeds[ct.id] || seeds[ct.id].length === 0)) {
      diagnostics.push({
        code: "VAL-CON-007",
        stage: "VAL-CON",
        severity: "warning",
        path: `$.contentModel.contentTypes[${idx}].id`,
        message: `Collection contentType '${ct.id}' has zero seedEntries; initial preview/static builds will trigger component emptyState policies`
      });
    }
  });

  // 3. SEO description length outside recommended 50-160 characters
  spec.pages.forEach((page, idx) => {
    const desc = page.seo.description;
    // Skip token-interpolated descriptions on dynamic pages
    if (!desc.includes("{") && (desc.length < 50 || desc.length > 160)) {
      diagnostics.push({
        code: "VAL-CON-007",
        stage: "VAL-CON",
        severity: "warning",
        path: `$.pages[${idx}].seo.description`,
        message: `Page '${page.id}' seo.description is ${desc.length} characters (recommended range is 50–160 characters)`
      });
    }
  });
}

