import { runBlueprintReferentialChecks } from "./blueprint-checks.js";
import { ComponentInstance, NavigationItem, SiteSpecV1, ValidationDiagnostic } from "../types/sitespec.js";

function checkUniqueIds(
  items: Array<{ id: string }>,
  collectionPath: string,
  entityName: string,
  diagnostics: ValidationDiagnostic[]
): Set<string> {
  const seen = new Set<string>();
  items.forEach((item, idx) => {
    if (seen.has(item.id)) {
      diagnostics.push({
        code: "VAL-REF-001",
        stage: "VAL-REF",
        severity: "error",
        path: `${collectionPath}[${idx}].id`,
        message: `Duplicate ${entityName} id '${item.id}' detected`
      });
    }
    seen.add(item.id);
  });
  return seen;
}

export function runStage2ReferentialValidation(spec: SiteSpecV1): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];

  // 1. VAL-REF-001: Global & Scoped ID Uniqueness
  const contentTypeIds = checkUniqueIds(spec.contentModel.contentTypes, "$.contentModel.contentTypes", "contentType", diagnostics);
  const taxonomyIds = checkUniqueIds(spec.contentModel.taxonomies ?? [], "$.contentModel.taxonomies", "taxonomy", diagnostics);
  const relationshipIds = checkUniqueIds(
    spec.contentModel.relationships ?? [],
    "$.contentModel.relationships",
    "relationship",
    diagnostics
  );
  const templateIds = checkUniqueIds(spec.pageTemplates, "$.pageTemplates", "pageTemplate", diagnostics);
  const pageIds = checkUniqueIds(spec.pages, "$.pages", "page", diagnostics);
  const navIds = checkUniqueIds(spec.navigation, "$.navigation", "navigation", diagnostics);
  const formIds = checkUniqueIds(spec.forms ?? [], "$.forms", "form", diagnostics);
  const assetIds = checkUniqueIds(spec.assets ?? [], "$.assets", "asset", diagnostics);
  const hasAssetsRegistry = (spec.assets ?? []).length > 0;

  // Build map of fields and relationship fields per contentTypeId
  const contentTypeFieldMap = new Map<string, Set<string>>();
  spec.contentModel.contentTypes.forEach((ct, ctIdx) => {
    const fieldSet = checkUniqueIds(ct.fields, `$.contentModel.contentTypes[${ctIdx}].fields`, "field", diagnostics);
    contentTypeFieldMap.set(ct.id, new Set(fieldSet));

    // Check identifierField & slugField exist on contentType
    if (!fieldSet.has(ct.identifierField)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `$.contentModel.contentTypes[${ctIdx}].identifierField`,
        message: `identifierField '${ct.identifierField}' does not exist in contentType '${ct.id}' fields`
      });
    }
    if (ct.slugField && !fieldSet.has(ct.slugField)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `$.contentModel.contentTypes[${ctIdx}].slugField`,
        message: `slugField '${ct.slugField}' does not exist in contentType '${ct.id}' fields`
      });
    }
    if (ct.publishingPolicy.defaultSort && !fieldSet.has(ct.publishingPolicy.defaultSort.field)) {
      diagnostics.push({
        code: "VAL-REF-003",
        stage: "VAL-REF",
        severity: "error",
        path: `$.contentModel.contentTypes[${ctIdx}].publishingPolicy.defaultSort.field`,
        message: `defaultSort.field '${ct.publishingPolicy.defaultSort.field}' does not exist on contentType '${ct.id}'`
      });
    }

    // Check contentType.taxonomies references
    (ct.taxonomies ?? []).forEach((taxId, tIdx) => {
      if (!taxonomyIds.has(taxId)) {
        diagnostics.push({
          code: "VAL-REF-002",
          stage: "VAL-REF",
          severity: "error",
          path: `$.contentModel.contentTypes[${ctIdx}].taxonomies[${tIdx}]`,
          message: `Unknown taxonomyId '${taxId}' referenced on contentType '${ct.id}'`
        });
      }
    });
  });

  // Check forms scoped field uniqueness and privacyPageId
  (spec.forms ?? []).forEach((form, fIdx) => {
    checkUniqueIds(form.fields, `$.forms[${fIdx}].fields`, "form field", diagnostics);
    if (form.consent.privacyPageId && !pageIds.has(form.consent.privacyPageId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `$.forms[${fIdx}].consent.privacyPageId`,
        message: `Unknown privacyPageId '${form.consent.privacyPageId}' referenced in form '${form.id}'`
      });
    }
  });

  // Check relationships & register sourceFieldId / inverseFieldId onto contentTypeFieldMap
  (spec.contentModel.relationships ?? []).forEach((rel, rIdx) => {
    if (!contentTypeIds.has(rel.sourceContentTypeId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `$.contentModel.relationships[${rIdx}].sourceContentTypeId`,
        message: `Unknown sourceContentTypeId '${rel.sourceContentTypeId}' in relationship '${rel.id}'`
      });
    } else {
      contentTypeFieldMap.get(rel.sourceContentTypeId)?.add(rel.sourceFieldId);
    }

    if (!contentTypeIds.has(rel.targetContentTypeId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `$.contentModel.relationships[${rIdx}].targetContentTypeId`,
        message: `Unknown targetContentTypeId '${rel.targetContentTypeId}' in relationship '${rel.id}'`
      });
    } else if (rel.inverseFieldId) {
      contentTypeFieldMap.get(rel.targetContentTypeId)?.add(rel.inverseFieldId);
    }
  });

  // Check taxonomies applicableContentTypes and term cycles (VAL-REF-004)
  (spec.contentModel.taxonomies ?? []).forEach((tax, tIdx) => {
    tax.applicableContentTypes.forEach((ctId, cIdx) => {
      if (!contentTypeIds.has(ctId)) {
        diagnostics.push({
          code: "VAL-REF-002",
          stage: "VAL-REF",
          severity: "error",
          path: `$.contentModel.taxonomies[${tIdx}].applicableContentTypes[${cIdx}]`,
          message: `Unknown contentTypeId '${ctId}' in taxonomy '${tax.id}' applicableContentTypes`
        });
      }
    });

    if (tax.terms && tax.terms.length > 0) {
      const termIds = checkUniqueIds(tax.terms, `$.contentModel.taxonomies[${tIdx}].terms`, "taxonomy term", diagnostics);
      const parentMap = new Map<string, string>();
      tax.terms.forEach((term, termIdx) => {
        if (term.parentId) {
          if (!termIds.has(term.parentId)) {
            diagnostics.push({
              code: "VAL-REF-002",
              stage: "VAL-REF",
              severity: "error",
              path: `$.contentModel.taxonomies[${tIdx}].terms[${termIdx}].parentId`,
              message: `Unknown parentId '${term.parentId}' on taxonomy term '${term.id}'`
            });
          } else {
            parentMap.set(term.id, term.parentId);
          }
        }
      });

      // Cycle detection on taxonomy terms
      detectParentChainCycles(parentMap, `$.contentModel.taxonomies[${tIdx}].terms`, "taxonomy term", diagnostics);
    }
  });

  // Site-level references (goals, compliance, seo, designSystem logos)
  spec.site.goals.forEach((goal, gIdx) => {
    if (!pageIds.has(goal.targetPageId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `$.site.goals[${gIdx}].targetPageId`,
        message: `Unknown targetPageId '${goal.targetPageId}' in site goal '${goal.id}'`
      });
    }
    if (goal.targetFormId && !formIds.has(goal.targetFormId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `$.site.goals[${gIdx}].targetFormId`,
        message: `Unknown targetFormId '${goal.targetFormId}' in site goal '${goal.id}'`
      });
    }
  });

  if (spec.site.compliance.privacyPolicyPageId && !pageIds.has(spec.site.compliance.privacyPolicyPageId)) {
    diagnostics.push({
      code: "VAL-REF-002",
      stage: "VAL-REF",
      severity: "error",
      path: "$.site.compliance.privacyPolicyPageId",
      message: `Unknown privacyPolicyPageId '${spec.site.compliance.privacyPolicyPageId}'`
    });
  }

  if (hasAssetsRegistry) {
    if (spec.site.seo.defaultOpenGraphImageAssetId && !assetIds.has(spec.site.seo.defaultOpenGraphImageAssetId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: "$.site.seo.defaultOpenGraphImageAssetId",
        message: `Unknown assetId '${spec.site.seo.defaultOpenGraphImageAssetId}'`
      });
    }
    const logos = spec.designSystem.brand.logos;
    if (logos) {
      if (!assetIds.has(logos.primaryAssetId)) {
        diagnostics.push({
          code: "VAL-REF-002",
          stage: "VAL-REF",
          severity: "error",
          path: "$.designSystem.brand.logos.primaryAssetId",
          message: `Unknown assetId '${logos.primaryAssetId}'`
        });
      }
      if (logos.inverseAssetId && !assetIds.has(logos.inverseAssetId)) {
        diagnostics.push({
          code: "VAL-REF-002",
          stage: "VAL-REF",
          severity: "error",
          path: "$.designSystem.brand.logos.inverseAssetId",
          message: `Unknown assetId '${logos.inverseAssetId}'`
        });
      }
      if (logos.monochromeAssetId && !assetIds.has(logos.monochromeAssetId)) {
        diagnostics.push({
          code: "VAL-REF-002",
          stage: "VAL-REF",
          severity: "error",
          path: "$.designSystem.brand.logos.monochromeAssetId",
          message: `Unknown assetId '${logos.monochromeAssetId}'`
        });
      }
    }
  }

  // Page map for navigation target kind check and cycle detection
  const pageById = new Map(spec.pages.map((p) => [p.id, p]));
  const pageParentMap = new Map<string, string>();
  const templateRegionsMap = new Map<string, Set<string>>();
  spec.pageTemplates.forEach((tpl) => {
    templateRegionsMap.set(tpl.id, new Set(tpl.regions.map((r) => r.id)));
  });

  // Validate Pages & Component Sections
  spec.pages.forEach((page, pIdx) => {
    const pagePath = `$.pages[${pIdx}]`;
    if (!templateIds.has(page.templateId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${pagePath}.templateId`,
        message: `Unknown templateId '${page.templateId}' on page '${page.id}'`
      });
    }
    if (page.parentId) {
      if (!pageIds.has(page.parentId)) {
        diagnostics.push({
          code: "VAL-REF-002",
          stage: "VAL-REF",
          severity: "error",
          path: `${pagePath}.parentId`,
          message: `Unknown parentId '${page.parentId}' on page '${page.id}'`
        });
      } else {
        pageParentMap.set(page.id, page.parentId);
      }
    }
    if (page.breadcrumbParentId && !pageIds.has(page.breadcrumbParentId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${pagePath}.breadcrumbParentId`,
        message: `Unknown breadcrumbParentId '${page.breadcrumbParentId}' on page '${page.id}'`
      });
    }
    if (page.contentTypeId && !contentTypeIds.has(page.contentTypeId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${pagePath}.contentTypeId`,
        message: `Unknown contentTypeId '${page.contentTypeId}' on page '${page.id}'`
      });
    }
    if (page.taxonomyId && !taxonomyIds.has(page.taxonomyId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${pagePath}.taxonomyId`,
        message: `Unknown taxonomyId '${page.taxonomyId}' on page '${page.id}'`
      });
    }
    if (hasAssetsRegistry && page.seo.openGraph?.imageAssetId && !assetIds.has(page.seo.openGraph.imageAssetId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${pagePath}.seo.openGraph.imageAssetId`,
        message: `Unknown assetId '${page.seo.openGraph.imageAssetId}' on page '${page.id}'`
      });
    }

    // Scoped component ID uniqueness
    checkUniqueIds(page.sections, `${pagePath}.sections`, "component instance", diagnostics);
    const allowedRegions = templateRegionsMap.get(page.templateId);

    page.sections.forEach((sec, sIdx) => {
      validateComponentReferences(
        sec,
        `${pagePath}.sections[${sIdx}]`,
        {
          contentTypeIds,
          contentTypeFieldMap,
          taxonomyIds,
          pageIds,
          formIds,
          assetIds,
          hasAssetsRegistry,
          allowedRegions
        },
        diagnostics
      );
    });
  });

  // Page parentId cycle detection (VAL-REF-004)
  detectParentChainCycles(pageParentMap, "$.pages", "page", diagnostics);

  // Navigation reference & cycle validation
  spec.navigation.forEach((nav, nIdx) => {
    const seenNavItemIds = new Set<string>();
    const ancestorIds = new Set<string>();

    function walkNavItems(items: NavigationItem[], basePath: string): void {
      items.forEach((item, iIdx) => {
        const itemPath = `${basePath}[${iIdx}]`;
        if (ancestorIds.has(item.id)) {
          diagnostics.push({
            code: "VAL-REF-004",
            stage: "VAL-REF",
            severity: "error",
            path: `${itemPath}.id`,
            message: `Circular navigation hierarchy detected involving NavigationItem '${item.id}'`
          });
          return;
        }
        if (seenNavItemIds.has(item.id)) {
          diagnostics.push({
            code: "VAL-REF-001",
            stage: "VAL-REF",
            severity: "error",
            path: `${itemPath}.id`,
            message: `Duplicate navigationItem id '${item.id}' in navigation '${nav.id}'`
          });
        }
        seenNavItemIds.add(item.id);

        if (item.targetType === "page") {
          if (!item.pageId || !pageIds.has(item.pageId)) {
            diagnostics.push({
              code: "VAL-REF-002",
              stage: "VAL-REF",
              severity: "error",
              path: `${itemPath}.pageId`,
              message: `NavigationItem '${item.id}' references unknown pageId '${item.pageId ?? ""}'`
            });
          } else {
            const targetPage = pageById.get(item.pageId)!;
            if (targetPage.kind !== "static" && targetPage.kind !== "collectionIndex") {
              diagnostics.push({
                code: "VAL-REF-002",
                stage: "VAL-REF",
                severity: "error",
                path: `${itemPath}.pageId`,
                message: `NavigationItem '${item.id}' targets page '${item.pageId}' of kind '${targetPage.kind}'; only 'static' or 'collectionIndex' pages may be directly linked in navigation`
              });
            }
          }
        }

        if (item.children && item.children.length > 0) {
          ancestorIds.add(item.id);
          walkNavItems(item.children, `${itemPath}.children`);
          ancestorIds.delete(item.id);
        }
      });
    }

    walkNavItems(nav.items, `$.navigation[${nIdx}].items`);
  });

  diagnostics.push(...runBlueprintReferentialChecks(spec));

  return diagnostics;
}

function validateComponentReferences(
  comp: ComponentInstance,
  compPath: string,
  ctx: {
    contentTypeIds: Set<string>;
    contentTypeFieldMap: Map<string, Set<string>>;
    taxonomyIds: Set<string>;
    pageIds: Set<string>;
    formIds: Set<string>;
    assetIds: Set<string>;
    hasAssetsRegistry: boolean;
    allowedRegions?: Set<string>;
  },
  diagnostics: ValidationDiagnostic[]
): void {
  if (ctx.allowedRegions && !ctx.allowedRegions.has(comp.region)) {
    diagnostics.push({
      code: "VAL-REF-002",
      stage: "VAL-REF",
      severity: "error",
      path: `${compPath}.region`,
      message: `Component '${comp.id}' targets region '${comp.region}' which is not defined in the page's template`
    });
  }

  // Validate props references (mediaAssetId, primaryCta.targetPageId, secondaryCta.targetPageId, filterTaxonomyId)
  if (comp.props) {
    const props = comp.props as Record<string, any>;
    if (ctx.hasAssetsRegistry && typeof props.mediaAssetId === "string" && !ctx.assetIds.has(props.mediaAssetId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${compPath}.props.mediaAssetId`,
        message: `Component '${comp.id}' references unknown mediaAssetId '${props.mediaAssetId}'`
      });
    }
    if (ctx.hasAssetsRegistry && Array.isArray(props.assetIds)) {
      props.assetIds.forEach((aid: string, idx: number) => {
        if (!ctx.assetIds.has(aid)) {
          diagnostics.push({
            code: "VAL-REF-002",
            stage: "VAL-REF",
            severity: "error",
            path: `${compPath}.props.assetIds[${idx}]`,
            message: `Component '${comp.id}' references unknown assetId '${aid}'`
          });
        }
      });
    }
    if (props.primaryCta?.targetPageId && !ctx.pageIds.has(props.primaryCta.targetPageId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${compPath}.props.primaryCta.targetPageId`,
        message: `Component '${comp.id}' primaryCta references unknown targetPageId '${props.primaryCta.targetPageId}'`
      });
    }
    if (props.secondaryCta?.targetPageId && !ctx.pageIds.has(props.secondaryCta.targetPageId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${compPath}.props.secondaryCta.targetPageId`,
        message: `Component '${comp.id}' secondaryCta references unknown targetPageId '${props.secondaryCta.targetPageId}'`
      });
    }
    if (props.filterTaxonomyId && !ctx.taxonomyIds.has(props.filterTaxonomyId)) {
      diagnostics.push({
        code: "VAL-REF-002",
        stage: "VAL-REF",
        severity: "error",
        path: `${compPath}.props.filterTaxonomyId`,
        message: `Component '${comp.id}' references unknown filterTaxonomyId '${props.filterTaxonomyId}'`
      });
    }
  }

  // Validate dataBindings references & field mappings (VAL-REF-002 & VAL-REF-003)
  if (comp.dataBindings) {
    for (const [slotKey, binding] of Object.entries(comp.dataBindings)) {
      const bindPath = `${compPath}.dataBindings.${slotKey}`;
      if (binding.source === "form") {
        if (!binding.formId || !ctx.formIds.has(binding.formId)) {
          diagnostics.push({
            code: "VAL-REF-002",
            stage: "VAL-REF",
            severity: "error",
            path: `${bindPath}.formId`,
            message: `Component '${comp.id}' references unknown formId '${binding.formId ?? ""}'`
          });
        }
      }

      if (binding.source === "contentType" || binding.source === "currentPageItem") {
        if (!binding.contentTypeId || !ctx.contentTypeIds.has(binding.contentTypeId)) {
          diagnostics.push({
            code: "VAL-REF-002",
            stage: "VAL-REF",
            severity: "error",
            path: `${bindPath}.contentTypeId`,
            message: `Component '${comp.id}' dataBinding '${slotKey}' references unknown contentTypeId '${binding.contentTypeId ?? ""}'`
          });
        } else {
          const validFields = ctx.contentTypeFieldMap.get(binding.contentTypeId)!;
          if (binding.filter && !validFields.has(binding.filter.field)) {
            diagnostics.push({
              code: "VAL-REF-003",
              stage: "VAL-REF",
              severity: "error",
              path: `${bindPath}.filter.field`,
              message: `Filter field '${binding.filter.field}' does not exist on contentType '${binding.contentTypeId}'`
            });
          }
          if (binding.sort) {
            binding.sort.forEach((s, sIdx) => {
              if (!validFields.has(s.field)) {
                diagnostics.push({
                  code: "VAL-REF-003",
                  stage: "VAL-REF",
                  severity: "error",
                  path: `${bindPath}.sort[${sIdx}].field`,
                  message: `Sort field '${s.field}' does not exist on contentType '${binding.contentTypeId}'`
                });
              }
            });
          }
          if (binding.fieldMapping) {
            for (const [mapKey, targetFieldOrPage] of Object.entries(binding.fieldMapping)) {
              if (mapKey === "ctaPageId") {
                if (!ctx.pageIds.has(targetFieldOrPage)) {
                  diagnostics.push({
                    code: "VAL-REF-002",
                    stage: "VAL-REF",
                    severity: "error",
                    path: `${bindPath}.fieldMapping.${mapKey}`,
                    message: `ctaPageId '${targetFieldOrPage}' in fieldMapping does not resolve to an existing page`
                  });
                }
              } else if (!targetFieldOrPage.startsWith("$route(") && !validFields.has(targetFieldOrPage)) {
                diagnostics.push({
                  code: "VAL-REF-003",
                  stage: "VAL-REF",
                  severity: "error",
                  path: `${bindPath}.fieldMapping.${mapKey}`,
                  message: `Mapped field '${targetFieldOrPage}' does not exist on contentType '${binding.contentTypeId}' or its relationships`
                });
              }
            }
          }
        }
      }
    }
  }
}

function detectParentChainCycles(
  parentMap: Map<string, string>,
  collectionPath: string,
  entityLabel: string,
  diagnostics: ValidationDiagnostic[]
): void {
  // 0 = unvisited, 1 = visiting, 2 = visited
  const state = new Map<string, number>();

  for (const startId of parentMap.keys()) {
    if ((state.get(startId) ?? 0) !== 0) continue;

    const chain: string[] = [];
    let curr: string | undefined = startId;

    while (curr !== undefined) {
      const st = state.get(curr) ?? 0;
      if (st === 1) {
        diagnostics.push({
          code: "VAL-REF-004",
          stage: "VAL-REF",
          severity: "error",
          path: collectionPath,
          message: `Circular ${entityLabel} parent hierarchy detected: ${[...chain, curr].join(" -> ")}`
        });
        break;
      }
      if (st === 2) break;

      state.set(curr, 1);
      chain.push(curr);
      curr = parentMap.get(curr);
    }

    for (const node of chain) {
      state.set(node, 2);
    }
  }
}

