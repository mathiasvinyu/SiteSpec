import {
  ComponentInstance,
  ComponentType,
  DeploymentCapability,
  FieldDefinition,
  FieldType,
  RenderingMode,
  SiteSpecV1
} from "../types/sitespec.js";

export type AdapterRole = "frontend" | "cms" | "dataLayer" | "deployment";

export interface AdapterCapabilityManifest {
  adapterId: string;
  role: AdapterRole;
  version: string;
  supportedSpecVersionRange: string;
  supportedComponentTypes?: ComponentType[];
  supportedFieldTypes?: FieldType[];
  supportedRenderingModes?: RenderingMode[];
  supportedDeploymentCapabilities?: DeploymentCapability[];
}

export interface UnmetCapability {
  path: string;
  requestedCapability: string;
  reason: string;
}

export interface CompatibilityReport {
  compatible: boolean;
  adapterId: string;
  role: AdapterRole;
  unmetCapabilities: UnmetCapability[];
}

function isSpecVersionCompatible(specVersion: string, range: string): boolean {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(specVersion.trim());
  if (!match) return false;
  const major = Number(match[1]);
  const minor = Number(match[2]);

  if (range.startsWith("^")) {
    const rMatch = /^\^(\d+)\.(\d+)\.(\d+)$/.exec(range.trim());
    if (!rMatch) return false;
    const rMajor = Number(rMatch[1]);
    const rMinor = Number(rMatch[2]);
    return major === rMajor && minor >= rMinor;
  }
  return specVersion.trim() === range.trim();
}

function collectComponentUsages(
  comp: ComponentInstance,
  basePath: string,
  out: Array<{ type: ComponentType; path: string }>
): void {
  out.push({ type: comp.componentType, path: `${basePath}.componentType` });
  if (comp.slots) {
    for (const [slotName, children] of Object.entries(comp.slots)) {
      children.forEach((child, idx) => {
        collectComponentUsages(child, `${basePath}.slots.${slotName}[${idx}]`, out);
      });
    }
  }
}

function collectFieldUsages(
  fields: FieldDefinition[],
  basePath: string,
  out: Array<{ type: FieldType; path: string }>
): void {
  fields.forEach((field, idx) => {
    const fPath = `${basePath}[${idx}]`;
    out.push({ type: field.type, path: `${fPath}.type` });
    if (field.subFields) {
      collectFieldUsages(field.subFields, `${fPath}.subFields`, out);
    }
    if (field.blocks) {
      field.blocks.forEach((b, bIdx) => {
        collectFieldUsages(b.fields, `${fPath}.blocks[${bIdx}].fields`, out);
      });
    }
  });
}

/**
 * Verifies whether a SiteSpec v1 document is 100% compatible with a target adapter's
 * declared Capability Manifest before artefact emission begins (Constitution Section 4.4 & 7.4).
 */
export function checkAdapterCompatibility(
  spec: SiteSpecV1,
  manifest: AdapterCapabilityManifest
): CompatibilityReport {
  const unmetCapabilities: UnmetCapability[] = [];

  if (!isSpecVersionCompatible(spec.specVersion, manifest.supportedSpecVersionRange)) {
    unmetCapabilities.push({
      path: "$.specVersion",
      requestedCapability: `specVersion:${spec.specVersion}`,
      reason: `Adapter '${manifest.adapterId}' supports specVersion range '${manifest.supportedSpecVersionRange}', which does not satisfy '${spec.specVersion}'`
    });
  }

  if (manifest.supportedComponentTypes) {
    const supportedSet = new Set(manifest.supportedComponentTypes);
    const usages: Array<{ type: ComponentType; path: string }> = [];
    spec.pages.forEach((p, pIdx) => {
      p.sections.forEach((sec, sIdx) => {
        collectComponentUsages(sec, `$.pages[${pIdx}].sections[${sIdx}]`, usages);
      });
    });
    spec.pageTemplates.forEach((tpl, tIdx) => {
      (tpl.pinnedComponents ?? []).forEach((sec, sIdx) => {
        collectComponentUsages(sec, `$.pageTemplates[${tIdx}].pinnedComponents[${sIdx}]`, usages);
      });
    });

    for (const usage of usages) {
      if (!supportedSet.has(usage.type)) {
        unmetCapabilities.push({
          path: usage.path,
          requestedCapability: `componentType:${usage.type}`,
          reason: `Adapter '${manifest.adapterId}' (${manifest.role}) does not support componentType '${usage.type}'`
        });
      }
    }
  }

  if (manifest.supportedFieldTypes) {
    const supportedFields = new Set(manifest.supportedFieldTypes);
    const fieldUsages: Array<{ type: FieldType; path: string }> = [];
    spec.contentModel.contentTypes.forEach((ct, ctIdx) => {
      collectFieldUsages(ct.fields, `$.contentModel.contentTypes[${ctIdx}].fields`, fieldUsages);
    });
    (spec.forms ?? []).forEach((form, fIdx) => {
      collectFieldUsages(form.fields, `$.forms[${fIdx}].fields`, fieldUsages);
    });

    for (const usage of fieldUsages) {
      if (!supportedFields.has(usage.type)) {
        unmetCapabilities.push({
          path: usage.path,
          requestedCapability: `fieldType:${usage.type}`,
          reason: `Adapter '${manifest.adapterId}' (${manifest.role}) does not support field type '${usage.type}'`
        });
      }
    }
  }

  if (manifest.supportedRenderingModes && spec.deploymentProfiles) {
    const supportedModes = new Set(manifest.supportedRenderingModes);
    spec.deploymentProfiles.forEach((prof, pIdx) => {
      if (!supportedModes.has(prof.renderingMode)) {
        unmetCapabilities.push({
          path: `$.deploymentProfiles[${pIdx}].renderingMode`,
          requestedCapability: `renderingMode:${prof.renderingMode}`,
          reason: `Adapter '${manifest.adapterId}' (${manifest.role}) does not support renderingMode '${prof.renderingMode}'`
        });
      }
    });
  }

  if (manifest.supportedDeploymentCapabilities && spec.deploymentProfiles) {
    const supportedCaps = new Set(manifest.supportedDeploymentCapabilities);
    spec.deploymentProfiles.forEach((prof, pIdx) => {
      prof.requiredCapabilities.forEach((cap, cIdx) => {
        if (!supportedCaps.has(cap)) {
          unmetCapabilities.push({
            path: `$.deploymentProfiles[${pIdx}].requiredCapabilities[${cIdx}]`,
            requestedCapability: `deploymentCapability:${cap}`,
            reason: `Adapter '${manifest.adapterId}' (${manifest.role}) does not support deployment capability '${cap}'`
          });
        }
      });
    });
  }

  return {
    compatible: unmetCapabilities.length === 0,
    adapterId: manifest.adapterId,
    role: manifest.role,
    unmetCapabilities
  };
}

