import fs from "node:fs";
import path from "node:path";
import { isMap, isSeq } from "yaml";
import { SpecEditor, type ApplyOptions } from "../blueprint/spec-editor.js";
import { unwrapEdit } from "./edit-errors.js";
import {
  NormalizedCMSCollection,
  NormalizedCMSField,
  NormalizedFieldType,
  FieldDriftItem,
  CollectionDriftReport,
  CMSDriftResponse,
  ReconcileFieldAction,
  ReconcileResponse
} from "./types.js";
import { NodeMutator } from "./node-mutator.js";

export class CMSDriftDetector {
  private workspaceDir: string;
  private specPath: string;

  constructor(workspaceDir: string) {
    this.workspaceDir = path.resolve(workspaceDir);
    this.specPath = path.join(this.workspaceDir, "sitespec.yaml");
  }

  /**
   * Introspects CMS schema definitions from the local filesystem or configured CMS apps
   */
  public introspectCMSSchema(): { connected: boolean; type: 'payload' | 'wordpress' | 'unknown'; url: string; collections: NormalizedCMSCollection[] } {
    // Check Payload CMS in apps/cms, cms, or current dir
    const payloadCandidates = [
      path.join(this.workspaceDir, "apps/cms/src/collections"),
      path.join(this.workspaceDir, "apps/cms/src/blocks.ts"),
      path.join(this.workspaceDir, "cms/src/collections"),
      path.join(this.workspaceDir, "cms/src/blocks.ts"),
      path.join(this.workspaceDir, "src/collections")
    ];

    const collections: NormalizedCMSCollection[] = [];
    let detectedType: 'payload' | 'wordpress' | 'unknown' = 'unknown';

    // 1. Check for individual Payload collection files
    for (const cDir of [
      path.join(this.workspaceDir, "apps/cms/src/collections"),
      path.join(this.workspaceDir, "cms/src/collections"),
      path.join(this.workspaceDir, "src/collections")
    ]) {
      if (fs.existsSync(cDir)) {
        detectedType = 'payload';
        try {
          const files = fs.readdirSync(cDir);
          for (const f of files) {
            if ((f.endsWith(".ts") || f.endsWith(".js")) && !f.includes("index") && !f.includes("Users")) {
              const fullPath = path.join(cDir, f);
              const content = fs.readFileSync(fullPath, "utf8");
              const parsed = this.parsePayloadCollectionFile(f, content);
              if (parsed) collections.push(parsed);
            }
          }
        } catch {
          // ignore read error
        }
      }
    }

    // 2. Check for WordPress ACF JSON directory
    const acfDir = path.join(this.workspaceDir, "acf-json");
    if (fs.existsSync(acfDir)) {
      detectedType = 'wordpress';
      try {
        const files = fs.readdirSync(acfDir);
        for (const f of files) {
          if (f.endsWith(".json") && f.startsWith("group_")) {
            const raw = fs.readFileSync(path.join(acfDir, f), "utf8");
            const parsed = JSON.parse(raw);
            const col = this.parseAcfGroupJson(parsed);
            if (col) collections.push(col);
          }
        }
      } catch {
        // ignore read error
      }
    }

    // 3. Fallback mock / sample collections if none on disk but Payload package exists
    const pkgPath = path.join(this.workspaceDir, "apps/cms/package.json");
    const standaloneCmsPkgPath = path.join(this.workspaceDir, "cms/package.json");
    if (collections.length === 0 && (fs.existsSync(pkgPath) || fs.existsSync(standaloneCmsPkgPath))) {
      detectedType = 'payload';
    }

    return {
      connected: detectedType !== 'unknown',
      type: detectedType,
      url: detectedType === 'payload' ? 'http://localhost:3000' : 'http://localhost:8080',
      collections
    };
  }

  /**
   * Compares introspected CMS collections against canonical sitespec.yaml entities
   */
  public computeDrift(): CMSDriftResponse {
    if (!fs.existsSync(this.specPath)) {
      return {
        success: false,
        cmsConnected: false,
        cmsType: 'unknown',
        lastChecked: new Date().toISOString(),
        overallStatus: 'offline',
        totalDriftedFields: 0,
        collections: []
      };
    }

    const { doc } = new NodeMutator(this.workspaceDir).getRawDocument();
    const specObj = doc.toJSON() || {};

    const specCollections = this.extractSpecCollections(specObj);
    const cmsResult = this.introspectCMSSchema();

    const collectionReports: CollectionDriftReport[] = [];
    let totalDriftCount = 0;

    // Compare CMS collections against Spec
    for (const cmsCol of cmsResult.collections) {
      const specCol = specCollections.get(cmsCol.slug);
      const driftedFields: FieldDriftItem[] = [];

      if (!specCol) {
        // Entire collection is in CMS but missing in spec
        for (const f of cmsCol.fields) {
          driftedFields.push({
            fieldName: f.name,
            collectionSlug: cmsCol.slug,
            driftType: 'ADDED_IN_CMS',
            cmsType: f.type,
            details: `Field exists in CMS collection '${cmsCol.slug}' but collection is not in spec`,
            breaking: false,
            fieldDefinition: f
          });
          totalDriftCount++;
        }
      } else {
        const specFieldMap = new Map(specCol.fields.map(sf => [sf.name, sf]));

        // Check each CMS field against spec
        for (const cmsField of cmsCol.fields) {
          const specField = specFieldMap.get(cmsField.name);
          if (!specField) {
            driftedFields.push({
              fieldName: cmsField.name,
              collectionSlug: cmsCol.slug,
              driftType: 'ADDED_IN_CMS',
              cmsType: cmsField.type,
              details: `Field defined in CMS but missing from sitespec.yaml`,
              breaking: false,
              fieldDefinition: cmsField
            });
            totalDriftCount++;
          } else if (specField.type !== cmsField.type && !(specField.type === "text" && cmsField.type === "textarea")) {
            driftedFields.push({
              fieldName: cmsField.name,
              collectionSlug: cmsCol.slug,
              driftType: 'TYPE_MISMATCH',
              specType: specField.type,
              cmsType: cmsField.type,
              details: `Type conflict: spec has '${specField.type}' but CMS has '${cmsField.type}'`,
              breaking: true,
              fieldDefinition: cmsField
            });
            totalDriftCount++;
          }
        }

        // Check for fields present in spec but deleted from CMS
        const cmsFieldMap = new Map(cmsCol.fields.map(cf => [cf.name, cf]));
        for (const specField of specCol.fields) {
          if (!cmsFieldMap.has(specField.name)) {
            driftedFields.push({
              fieldName: specField.name,
              collectionSlug: cmsCol.slug,
              driftType: 'REMOVED_IN_CMS',
              specType: specField.type,
              details: `Field defined in spec but absent from CMS schema`,
              breaking: false
            });
            totalDriftCount++;
          }
        }
      }

      collectionReports.push({
        collectionSlug: cmsCol.slug,
        collectionName: cmsCol.name,
        inSync: driftedFields.length === 0,
        driftedFields
      });
    }

    return {
      success: true,
      cmsConnected: cmsResult.connected,
      cmsType: cmsResult.type,
      cmsUrl: cmsResult.url,
      lastChecked: new Date().toISOString(),
      overallStatus: totalDriftCount === 0 ? 'in_sync' : 'drift_detected',
      totalDriftedFields: totalDriftCount,
      collections: collectionReports
    };
  }

  /**
   * Reconciles accepted CMS fields back into sitespec.yaml through SpecEditor,
   * preserving comments, validating schema compliance, re-stamping the content hash,
   * and protecting approved specs.
   */
  public reconcileSpec(actions: ReconcileFieldAction[], edit: ApplyOptions = {}): ReconcileResponse {
    let appliedCount = 0;
    const updatedCollections = new Set<string>();

    const result = unwrapEdit(
      new SpecEditor(this.specPath).mutate((doc) => {
        const canonical = doc.has("specVersion") || doc.has("contentModel");

        for (const act of actions) {
          if (act.action !== "accept_cms" || !act.fieldDefinition) continue;

          const colSlug = act.collectionSlug;
          updatedCollections.add(colSlug);

          if (canonical) {
            const kebabSlug = this.toKebabId(colSlug);
            const camelFieldId = this.toCamelId(act.fieldName);
            const canonicalField = this.buildCanonicalField(camelFieldId, act.fieldDefinition);

            let typesNode = doc.getIn(["contentModel", "contentTypes"], true);
            if (!isSeq(typesNode)) {
              doc.setIn(["contentModel", "contentTypes"], []);
              typesNode = doc.getIn(["contentModel", "contentTypes"], true);
            }
            if (!isSeq(typesNode)) continue;

            const ctIndex = typesNode.items.findIndex(
              (item) => isMap(item) && (item.get("id") === colSlug || item.get("id") === kebabSlug)
            );

            if (ctIndex === -1) {
              const name = this.humanize(kebabSlug);
              typesNode.add(
                doc.createNode({
                  id: kebabSlug,
                  name,
                  pluralName: name.endsWith("s") ? name : `${name}s`,
                  kind: "collection",
                  routeable: false,
                  identifierField: camelFieldId,
                  publishingPolicy: { supportsDrafts: true },
                  fields: [canonicalField]
                })
              );
            } else {
              const fieldsPath = ["contentModel", "contentTypes", ctIndex, "fields"];
              let fieldsNode = doc.getIn(fieldsPath, true);
              if (!isSeq(fieldsNode)) {
                doc.setIn(fieldsPath, []);
                fieldsNode = doc.getIn(fieldsPath, true);
              }
              if (isSeq(fieldsNode)) {
                const fieldIdx = fieldsNode.items.findIndex(
                  (item) => isMap(item) && (item.get("id") === act.fieldName || item.get("id") === camelFieldId)
                );
                if (fieldIdx === -1) {
                  fieldsNode.add(doc.createNode(canonicalField));
                } else {
                  doc.setIn([...fieldsPath, fieldIdx, "type"], canonicalField.type);
                  doc.setIn([...fieldsPath, fieldIdx, "label"], canonicalField.label);
                  if (canonicalField.options) {
                    doc.setIn([...fieldsPath, fieldIdx, "options"], canonicalField.options);
                  }
                }
              }
            }
          } else {
            // Legacy minimal spec shape (collections.<slug>.schema.properties.<fieldName>)
            if (!doc.has("collections")) {
              doc.set("collections", {});
            }

            const colPath = ["collections", colSlug];
            if (!doc.hasIn(colPath)) {
              doc.setIn(colPath, {
                name: this.humanize(colSlug),
                schema: {
                  type: "object",
                  properties: {}
                }
              });
            }

            const fieldPath = ["collections", colSlug, "schema", "properties", act.fieldName];
            doc.setIn(fieldPath, {
              type: this.mapNormalizedTypeToJsonSchema(act.fieldDefinition.type),
              title: act.fieldDefinition.label || this.humanize(act.fieldName)
            });
          }

          appliedCount++;
        }
      }, edit)
    );

    return {
      success: true,
      appliedCount,
      updatedCollections: Array.from(updatedCollections),
      contentHash: result.contentHash ?? "",
      etag: result.etag,
      revokedApproval: result.revokedApproval
    };
  }

  private extractSpecCollections(specObj: any): Map<string, { name: string; fields: Array<{ name: string; type: string }> }> {
    const map = new Map<string, { name: string; fields: Array<{ name: string; type: string }> }>();

    // 0. Canonical SiteSpec v1 contentModel.contentTypes
    if (Array.isArray(specObj.contentModel?.contentTypes)) {
      for (const ct of specObj.contentModel.contentTypes) {
        if (!ct || typeof ct.id !== "string") continue;
        const fields: Array<{ name: string; type: string }> = Array.isArray(ct.fields)
          ? ct.fields
              .filter((f: any) => f && typeof (f.id || f.name) === "string")
              .map((f: any) => ({
                name: f.id || f.name,
                type: this.mapCanonicalFieldTypeToNormalized(String(f.type || "shortText"))
              }))
          : [];
        map.set(ct.id, {
          name: ct.name || this.humanize(ct.id),
          fields
        });
      }
    }

    // 1. Legacy collections node
    if (specObj.collections && typeof specObj.collections === "object") {
      for (const [colSlug, colVal] of Object.entries(specObj.collections)) {
        const col = colVal as any;
        const fields: Array<{ name: string; type: string }> = [];

        if (col.schema?.properties && typeof col.schema.properties === "object") {
          for (const [propName, propVal] of Object.entries(col.schema.properties)) {
            const p = propVal as any;
            fields.push({
              name: propName,
              type: this.mapJsonSchemaToNormalized(p.type || "string")
            });
          }
        } else if (Array.isArray(col.fields)) {
          for (const f of col.fields) {
            fields.push({
              name: f.name || f.id,
              type: f.type || "text"
            });
          }
        }

        map.set(colSlug, {
          name: col.name || this.humanize(colSlug),
          fields
        });
      }
    }

    // 2. Check entities node
    if (specObj.entities && typeof specObj.entities === "object") {
      for (const [entSlug, entVal] of Object.entries(specObj.entities)) {
        if (!map.has(entSlug)) {
          const ent = entVal as any;
          const fields: Array<{ name: string; type: string }> = [];
          if (ent.properties && typeof ent.properties === "object") {
            for (const [propName, propVal] of Object.entries(ent.properties)) {
              fields.push({
                name: propName,
                type: this.mapJsonSchemaToNormalized((propVal as any).type || "string")
              });
            }
          }
          map.set(entSlug, {
            name: ent.name || this.humanize(entSlug),
            fields
          });
        }
      }
    }

    return map;
  }

  private parsePayloadCollectionFile(filename: string, content: string): NormalizedCMSCollection | null {
    const slugMatch = content.match(/slug:\s*['"]([^'"]+)['"]/);
    const slug = slugMatch ? slugMatch[1] : filename.replace(/\.(ts|js)$/, '');

    const fields: NormalizedCMSField[] = [];

    // Parse simple field patterns from Payload CollectionConfig
    const fieldRegex = /{\s*name:\s*['"]([^'"]+)['"]\s*,\s*type:\s*['"]([^'"]+)['"]/g;
    let match: RegExpExecArray | null;
    while ((match = fieldRegex.exec(content)) !== null) {
      const name = match[1];
      const rawType = match[2];
      fields.push({
        name,
        type: this.mapPayloadTypeToNormalized(rawType)
      });
    }

    return {
      slug,
      name: this.humanize(slug),
      fields
    };
  }

  private parseAcfGroupJson(json: any): NormalizedCMSCollection | null {
    if (!json.title && !json.key) return null;
    const slug = (json.title || json.key).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const fields: NormalizedCMSField[] = [];

    if (Array.isArray(json.fields)) {
      for (const f of json.fields) {
        fields.push({
          name: f.name || f.key,
          label: f.label || f.name,
          type: this.mapAcfTypeToNormalized(f.type)
        });
      }
    }

    return {
      slug,
      name: json.title || this.humanize(slug),
      fields
    };
  }

  private mapPayloadTypeToNormalized(pType: string): NormalizedFieldType {
    switch (pType.toLowerCase()) {
      case "textarea":
        return "textarea";
      case "number":
        return "number";
      case "checkbox":
        return "boolean";
      case "select":
        return "select";
      case "relationship":
        return "relationship";
      case "upload":
        return "media";
      case "json":
        return "json";
      default:
        return "text";
    }
  }

  private mapAcfTypeToNormalized(acfType: string): NormalizedFieldType {
    switch (acfType.toLowerCase()) {
      case "textarea":
        return "textarea";
      case "number":
        return "number";
      case "true_false":
        return "boolean";
      case "select":
        return "select";
      case "post_object":
        return "relationship";
      case "image":
        return "media";
      default:
        return "text";
    }
  }

  private mapJsonSchemaToNormalized(schemaType: string): NormalizedFieldType {
    switch (schemaType.toLowerCase()) {
      case "number":
      case "integer":
        return "number";
      case "boolean":
        return "boolean";
      case "array":
        return "json";
      default:
        return "text";
    }
  }

  private mapNormalizedTypeToJsonSchema(normType: NormalizedFieldType): string {
    switch (normType) {
      case "number":
        return "number";
      case "boolean":
        return "boolean";
      case "json":
        return "array";
      default:
        return "string";
    }
  }

  private mapCanonicalFieldTypeToNormalized(canonicalType: string): NormalizedFieldType {
    switch (canonicalType) {
      case "longText":
      case "richText":
        return "textarea";
      case "integer":
      case "decimal":
        return "number";
      case "boolean":
        return "boolean";
      case "enum":
        return "select";
      case "media":
        return "media";
      case "object":
      case "repeater":
      case "flexibleBlocks":
        return "json";
      default:
        return "text";
    }
  }

  private buildCanonicalField(id: string, def: NormalizedCMSField): Record<string, unknown> {
    const base: Record<string, unknown> = {
      id,
      label: def.label || this.humanize(id),
      required: Boolean(def.required)
    };
    switch (def.type) {
      case "textarea":
        return { ...base, type: "longText" };
      case "number":
        return { ...base, type: "decimal" };
      case "boolean":
        return { ...base, type: "boolean" };
      case "media":
        return { ...base, type: "media" };
      case "select":
        if (def.options && def.options.length > 0) {
          return { ...base, type: "enum", options: def.options };
        }
        return { ...base, type: "shortText" };
      default:
        return { ...base, type: "shortText" };
    }
  }

  private toKebabId(raw: string): string {
    const clean = raw
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return /^[a-z]/.test(clean) ? clean : `col-${clean || "item"}`;
  }

  private toCamelId(raw: string): string {
    const parts = raw
      .replace(/[^a-zA-Z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return "field";
    const camel = parts
      .map((part, idx) =>
        idx === 0 ? part.charAt(0).toLowerCase() + part.slice(1) : part.charAt(0).toUpperCase() + part.slice(1)
      )
      .join("");
    return /^[a-z]/.test(camel) ? camel : `field${camel.charAt(0).toUpperCase()}${camel.slice(1)}`;
  }

  private humanize(str: string): string {
    return str
      .replace(/[-_]/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^\w/, c => c.toUpperCase())
      .trim();
  }
}
