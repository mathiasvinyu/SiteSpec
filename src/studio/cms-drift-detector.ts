import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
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
    // Check Payload CMS in apps/cms or current dir
    const payloadCandidates = [
      path.join(this.workspaceDir, "apps/cms/src/collections"),
      path.join(this.workspaceDir, "apps/cms/src/blocks.ts"),
      path.join(this.workspaceDir, "src/collections")
    ];

    const collections: NormalizedCMSCollection[] = [];
    let detectedType: 'payload' | 'wordpress' | 'unknown' = 'unknown';

    // 1. Check for individual Payload collection files
    for (const cDir of [path.join(this.workspaceDir, "apps/cms/src/collections"), path.join(this.workspaceDir, "src/collections")]) {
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
    if (collections.length === 0 && fs.existsSync(pkgPath)) {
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
   * Reconciles accepted CMS fields back into sitespec.yaml
   */
  public reconcileSpec(actions: ReconcileFieldAction[]): ReconcileResponse {
    const mutator = new NodeMutator(this.workspaceDir);
    const { doc } = mutator.getRawDocument();

    let appliedCount = 0;
    const updatedCollections = new Set<string>();

    for (const act of actions) {
      if (act.action === 'accept_cms' && act.fieldDefinition) {
        const colSlug = act.collectionSlug;
        updatedCollections.add(colSlug);

        // Ensure collections object exists in spec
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

        // Add or update property under collections.<slug>.schema.properties.<fieldName>
        const fieldPath = ["collections", colSlug, "schema", "properties", act.fieldName];
        doc.setIn(fieldPath, {
          type: this.mapNormalizedTypeToJsonSchema(act.fieldDefinition.type),
          title: act.fieldDefinition.label || this.humanize(act.fieldName)
        });

        appliedCount++;
      }
    }

    const serialized = doc.toString();
    fs.writeFileSync(this.specPath, serialized, "utf8");

    return {
      success: true,
      appliedCount,
      updatedCollections: Array.from(updatedCollections),
      contentHash: "hash_" + Date.now()
    };
  }

  private extractSpecCollections(specObj: any): Map<string, { name: string; fields: Array<{ name: string; type: string }> }> {
    const map = new Map<string, { name: string; fields: Array<{ name: string; type: string }> }>();

    // 1. Check collections node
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

  private humanize(str: string): string {
    return str
      .replace(/[-_]/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^\w/, c => c.toUpperCase())
      .trim();
  }
}
