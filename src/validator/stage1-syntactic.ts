import { COMPONENT_CONTRACTS, CANONICAL_COMPONENT_TYPES } from "../schema/components.js";
import { MANDATORY_ROOT_SECTIONS, SiteSpecV1Schema } from "../schema/index.js";
import { CAMEL_ID_REGEX, KEBAB_ID_REGEX, SPEC_VERSION_V1_REGEX } from "../schema/primitives.js";
import { ComponentInstance, SiteSpecV1, ValidationDiagnostic } from "../types/sitespec.js";

const PROHIBITED_KEY_PREFIX_REGEX =
  /^(astro|acf|wordpress|wp|graphql|cloudflare|tailwind|nextjs|svelte|strapi|sanity|contentful|directus)_/i;
const PROHIBITED_ACF_KEY_REGEX = /^(field|group)_[a-zA-Z0-9]+$/;
const PROHIBITED_DIRECTIVE_REGEX =
  /\b(client:load|client:idle|client:visible|client:only|use client|use server|v-if|v-for|className)\b/;
const PROHIBITED_GRAPHQL_REGEX = /^\s*(query|mutation|fragment)\s+[A-Za-z0-9_]*\s*(\(|{|\bon\b)/m;
const PROHIBITED_PHP_REGEX = /<\?(php|=)/i;
const RAW_HTML_TAG_REGEX = /<\/?[a-zA-Z!][a-zA-Z0-9-]*(?:\s+[^>]*)?>/;
// Match genuine WordPress/page-builder shortcodes without flagging ordinary English
// bracketed notes like "roasted [date]", "[optional]", or "[sic]":
//  1. Closing shortcode tags: [/gallery], [/vc_row]
//  2. Shortcode tags with key=value attributes: [gallery ids="1,2"], [contact-form-7 id="42"]
//  3. Bare known CMS/builder shortcode tags: [vc_row], [et_pb_section], [woocommerce_cart]
const CMS_SHORTCODE_REGEX =
  /\[\/[a-zA-Z_][a-zA-Z0-9_-]*\]|\[[a-zA-Z_][a-zA-Z0-9_-]*(?:\s+[a-zA-Z_][a-zA-Z0-9_-]*\s*=\s*(?:"[^"]*"|'[^']*'|[^\s\]]+))+\s*\/?\](?!\()|\[(?:vc_[a-zA-Z0-9_-]+|et_pb_[a-zA-Z0-9_-]+|wp_[a-zA-Z0-9_-]+|woocommerce_[a-zA-Z0-9_-]+|elementor-[a-zA-Z0-9_-]+|contact-form-7|gravityform|gravityforms|wpforms|acf)\s*\/?\](?!\()/i;

function formatJsonPath(pathSegments: Array<string | number>): string {
  let result = "$";
  for (const seg of pathSegments) {
    if (typeof seg === "number") {
      result += `[${seg}]`;
    } else if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(seg)) {
      result += `.${seg}`;
    } else {
      result += `["${seg}"]`;
    }
  }
  return result;
}

/**
 * Recursively scans the raw specification tree for implementation leakage,
 * framework directives, ACF keys, GraphQL queries, and raw HTML tags (VAL-SYN-005).
 */
export function scanForImplementationLeakage(
  node: unknown,
  currentPath: Array<string | number>,
  diagnostics: ValidationDiagnostic[]
): void {
  if (node === null || node === undefined) return;

  if (typeof node === "string") {
    if (PROHIBITED_ACF_KEY_REGEX.test(node.trim())) {
      diagnostics.push({
        code: "VAL-SYN-005",
        stage: "VAL-SYN",
        severity: "error",
        path: formatJsonPath(currentPath),
        message: `Prohibited ACF internal key '${node}' detected in specification value`,
        suggestion: "Use canonical kebab-case or camelCase domain identifiers instead of ACF field_/group_ keys"
      });
    }
    if (PROHIBITED_DIRECTIVE_REGEX.test(node)) {
      diagnostics.push({
        code: "VAL-SYN-005",
        stage: "VAL-SYN",
        severity: "error",
        path: formatJsonPath(currentPath),
        message: `Prohibited frontend framework directive detected in '${node}'`,
        suggestion: "Remove framework-specific directives (e.g. client:load, use client, v-if, className)"
      });
    }
    if (PROHIBITED_GRAPHQL_REGEX.test(node)) {
      diagnostics.push({
        code: "VAL-SYN-005",
        stage: "VAL-SYN",
        severity: "error",
        path: formatJsonPath(currentPath),
        message: "Prohibited raw GraphQL query/fragment string detected in specification",
        suggestion: "Use declarative component dataBindings instead of raw GraphQL queries"
      });
    }
    if (PROHIBITED_PHP_REGEX.test(node) || RAW_HTML_TAG_REGEX.test(node)) {
      diagnostics.push({
        code: "VAL-SYN-005",
        stage: "VAL-SYN",
        severity: "error",
        path: formatJsonPath(currentPath),
        message: `Prohibited raw HTML or script/PHP markup detected in '${node}'`,
        suggestion: "Use restricted CommonMark Markdown without raw HTML tags or scripts"
      });
    }
    if (CMS_SHORTCODE_REGEX.test(node)) {
      diagnostics.push({
        code: "VAL-SYN-005",
        stage: "VAL-SYN",
        severity: "error",
        path: formatJsonPath(currentPath),
        message: `Prohibited CMS shortcode syntax detected in '${node}'`,
        suggestion: "Replace CMS shortcodes with structured SiteSpec components or Markdown"
      });
    }
    return;
  }

  if (Array.isArray(node)) {
    node.forEach((item, index) => {
      scanForImplementationLeakage(item, [...currentPath, index], diagnostics);
    });
    return;
  }

  if (typeof node === "object") {
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      const nextPath = [...currentPath, key];
      const normalizedKey = key.replace(/^x-/, "");
      if (
        PROHIBITED_KEY_PREFIX_REGEX.test(key) ||
        PROHIBITED_KEY_PREFIX_REGEX.test(normalizedKey) ||
        PROHIBITED_ACF_KEY_REGEX.test(key)
      ) {
        diagnostics.push({
          code: "VAL-SYN-005",
          stage: "VAL-SYN",
          severity: "error",
          path: formatJsonPath(nextPath),
          message: `Prohibited implementation-specific key '${key}' detected in specification`,
          suggestion: "Replace implementation-coupled keys (astro_*, acf_*, wordpress_*, graphql_*) with canonical SiteSpec domain fields"
        });
      }
      scanForImplementationLeakage(value, nextPath, diagnostics);
    }
  }
}

function validateComponentContractsRecursive(
  comp: ComponentInstance,
  basePath: Array<string | number>,
  diagnostics: ValidationDiagnostic[]
): void {
  const contract = COMPONENT_CONTRACTS[comp.componentType as keyof typeof COMPONENT_CONTRACTS];
  if (!contract) {
    diagnostics.push({
      code: "VAL-SYN-004",
      stage: "VAL-SYN",
      severity: "error",
      path: formatJsonPath([...basePath, "componentType"]),
      message: `Unknown componentType '${comp.componentType}'. Must be one of: ${CANONICAL_COMPONENT_TYPES.join(", ")}`
    });
    return;
  }

  const propsToValidate = comp.props ?? {};
  const propsParsed = contract.propsSchema.safeParse(propsToValidate);
  if (!propsParsed.success) {
    for (const issue of propsParsed.error.issues) {
      diagnostics.push({
        code: "VAL-SYN-004",
        stage: "VAL-SYN",
        severity: "error",
        path: formatJsonPath([...basePath, "props", ...issue.path]),
        message: `Component '${comp.id}' (${comp.componentType}) props error: ${issue.message}`,
        suggestion: "Ensure component props conform strictly to the closed schema for this componentType; place custom properties under extensions"
      });
    }
  }

  const bindings = comp.dataBindings ?? {};
  for (const reqSlot of contract.requiredBindingSlots) {
    if (!bindings[reqSlot]) {
      diagnostics.push({
        code: "VAL-SYN-004",
        stage: "VAL-SYN",
        severity: "error",
        path: formatJsonPath([...basePath, "dataBindings", reqSlot]),
        message: `Component '${comp.id}' (${comp.componentType}) requires dataBindings.${reqSlot}`
      });
    }
  }

  for (const slotKey of Object.keys(bindings)) {
    if (!contract.allowedBindingSlots.includes(slotKey)) {
      diagnostics.push({
        code: "VAL-SYN-004",
        stage: "VAL-SYN",
        severity: "error",
        path: formatJsonPath([...basePath, "dataBindings", slotKey]),
        message: `Component '${comp.id}' (${comp.componentType}) does not allow dataBindings slot '${slotKey}' (allowed: ${
          contract.allowedBindingSlots.join(", ") || "none"
        })`
      });
    }
  }

  if (comp.slots) {
    for (const [slotName, children] of Object.entries(comp.slots)) {
      children.forEach((child, idx) => {
        validateComponentContractsRecursive(child, [...basePath, "slots", slotName, idx], diagnostics);
      });
    }
  }
}

export function runStage1SyntacticValidation(rawObj: Record<string, unknown>): {
  diagnostics: ValidationDiagnostic[];
  document?: SiteSpecV1;
} {
  const diagnostics: ValidationDiagnostic[] = [];

  // 1. VAL-SYN-001: Check required root sections explicitly
  for (const section of MANDATORY_ROOT_SECTIONS) {
    if (!(section in rawObj) || rawObj[section] === undefined || rawObj[section] === null) {
      diagnostics.push({
        code: "VAL-SYN-001",
        stage: "VAL-SYN",
        severity: "error",
        path: `$.${section}`,
        message: `Missing mandatory root section '${section}'`
      });
    }
  }

  // 2. VAL-SYN-002: Check specVersion compatibility
  if (typeof rawObj.specVersion === "string" && !SPEC_VERSION_V1_REGEX.test(rawObj.specVersion)) {
    diagnostics.push({
      code: "VAL-SYN-002",
      stage: "VAL-SYN",
      severity: "error",
      path: "$.specVersion",
      message: `Unsupported or invalid specVersion '${rawObj.specVersion}'. Must match ^1.0.0`
    });
  }

  // 3. VAL-SYN-005: Scan entire document for implementation leakage and raw HTML
  scanForImplementationLeakage(rawObj, [], diagnostics);

  // 4. Parse with SiteSpecV1Schema for VAL-SYN-003 and VAL-SYN-004
  const parsed = SiteSpecV1Schema.safeParse(rawObj);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const pathStr = formatJsonPath(issue.path);
      const lastSeg = issue.path[issue.path.length - 1];
      let code = "VAL-SYN-004";

      if (issue.path.length === 1 && MANDATORY_ROOT_SECTIONS.includes(issue.path[0] as any)) {
        if (diagnostics.some((d) => d.code === "VAL-SYN-001" && d.path === pathStr)) {
          continue;
        }
      }
      if (pathStr === "$.specVersion" && diagnostics.some((d) => d.code === "VAL-SYN-002")) {
        continue;
      }
      if (lastSeg === "id" && issue.message.includes("Identifier must be")) {
        code = "VAL-SYN-003";
      } else if (lastSeg === "id" && issue.message.includes("Field identifier must be")) {
        code = "VAL-SYN-003";
      }

      diagnostics.push({
        code,
        stage: "VAL-SYN",
        severity: "error",
        path: pathStr,
        message: issue.message
      });
    }
  }

  // Also check per-component strict contracts even if base schema succeeded or partially succeeded
  const pages = Array.isArray(rawObj.pages) ? (rawObj.pages as any[]) : [];
  pages.forEach((page, pIdx) => {
    if (page && Array.isArray(page.sections)) {
      page.sections.forEach((sec: any, sIdx: number) => {
        if (sec && typeof sec === "object" && typeof sec.componentType === "string") {
          validateComponentContractsRecursive(sec as ComponentInstance, ["pages", pIdx, "sections", sIdx], diagnostics);
        }
      });
    }
  });

  const templates = Array.isArray(rawObj.pageTemplates) ? (rawObj.pageTemplates as any[]) : [];
  templates.forEach((tpl, tIdx) => {
    if (tpl && Array.isArray(tpl.pinnedComponents)) {
      tpl.pinnedComponents.forEach((sec: any, sIdx: number) => {
        if (sec && typeof sec === "object" && typeof sec.componentType === "string") {
          validateComponentContractsRecursive(
            sec as ComponentInstance,
            ["pageTemplates", tIdx, "pinnedComponents", sIdx],
            diagnostics
          );
        }
      });
    }
  });

  return {
    diagnostics,
    document: parsed.success ? (parsed.data as unknown as SiteSpecV1) : undefined
  };
}

